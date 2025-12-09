const { eq } = require("drizzle-orm");
const { users, user_Courses, certificates, allcourses } = require("../db");
const db = require("../db/db");
const excelJS = require("exceljs");
exports.exportUsersReport = async (req, res) => {
  const { userId } = req.query;
  const checkUser = await db
    .select()
    .from(user_Courses)
    .where(eq(user_Courses.user_id, userId));

  if (!checkUser) {
    return res.status(404).json({
      isSuccess: false,
      message: "Something went wrong with exporting data",
    });
  }
  try {
    const rawData = await db
      .select()
      .from(users)
      .leftJoin(user_Courses, eq(user_Courses.user_id, users.user_id)) // join courses (may be null)
      .leftJoin(allcourses, eq(allcourses.course_id, user_Courses.course_id)) // join course name (may be null)
      .leftJoin(certificates, eq(certificates.userID, users.user_id)) // join certificates
      .where(eq(users.user_id, userId));

    const usersData = rawData.reduce((acc, row) => {
      const userId = row.users.user_id;

      if (!acc[userId]) {
        acc[userId] = {
          username: row.users.user_name, // keep user info
          courses: [],
          certificates: [],
        };
      }

      // Push only the fields you need for courses
      if (row.user_courses?.course_id) {
        acc[userId].courses.push({
          name: row.courses.course_name,
          is_completed: row.user_courses.is_completed,
          progress: row.user_courses.progress,
          enrolled_at: row.user_courses.enrolled_at,
        });
      }

      // Push only the fields you need for certificates
      if (row.certificates?.certificate_id) {
        const exists = acc[userId].certificates.find(
          (c) => c.id === row.certificates.certificate_id
        );

        if (!exists) {
          acc[userId].certificates.push({
            score: row.certificates.score,
            certificate_url: row.certificates.certificate_url,
          });
        }
      }

      return acc;
    }, {});

    if (!usersData) {
      return res.status(404).json({
        isSuccess: false,
        message: "Something went wrong with exporting data",
      });
    }
    console.log(usersData);

    const workbook = new excelJS.Workbook(); //creates a new Excel workbook using the exceljs library.
    const workSheet = workbook.addWorksheet("Users Report"); //Adds a new worksheet (a tab in Excel) named "Users Report" to the workbook.
    // This is where all the data will go—like rows and columns you see in an Excel table.

    workSheet.columns = [
      {
        header: "Name",
        key: "name",
        width: 30,
      },
      {
        header: "Course Name",
        key: "course_name",
        width: 40,
      },
      {
        header: "Completed",
        key: "completed",
        width: 20,
      },
      {
        header: "Progress",
        key: "progress",
        width: 20,
      },
      {
        header: "Enrolled Date",
        key: "enrolled_date",
        width: 20,
      },
      {
        header: "Certificate url",
        key: "certificate_url",
        width: 20,
      },
      {
        header: "Final test score",
        key: "final_test_score",
        width: 20,
      },
    ];
    Object.values(usersData).forEach((user) => {
      const maxRows = Math.max(user.courses.length, user.certificates.length);

      for (let i = 0; i < maxRows; i++) {
        const row = workSheet.addRow({
          name: user.username,
          course_name: user.courses[i]?.name || "",
          completed: user.courses[i]?.is_completed ? "Yes" : "No", // show Yes/No
          progress:
            user.courses[i]?.progress != null
              ? `${user.courses[i].progress}%`
              : "",
          enrolled_date: user.courses[i]?.enrolled_at ?? "",
          final_test_score:
            user.certificates[i]?.score != null
              ? `${user.certificates[i].score}%`
              : "",
          certificate_url: user.certificates[i]?.certificate_url || "",
        });
        row.getCell("progress").alignment = { horizontal: "left" };
        row.getCell("final_test_score").alignment = { horizontal: "left" };
        // Make the certificate_url clickable
        if (user.certificates[i]?.certificate_url) {
          row.getCell("certificate_url").value = {
            text: "View PDF",
            hyperlink: user.certificates[i].certificate_url,
          };
          row.getCell("certificate_url").font = {
            color: { argb: "FF0000FF" },
            underline: true,
          };
        }
      }
    });

    res.setHeader(
      "Content-Type", //: What kind of file this is (in this case, an Excel .xlsx file).
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" /////MIME Type
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="tasks_report.xlsx"' //That this is a file that should be downloaded instead of opened in the browser, and the filename should be "tasks_report.xlsx".
    );

    return (
      workbook.xlsx
        .write(res) ////writes the Excel workbook to the HTTP response stream (res).
        // It basically says: "Take the in-memory Excel file we built and stream it directly to the user as a downloadable file."
        .then(() => {
          res.end();
        })
    );
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
