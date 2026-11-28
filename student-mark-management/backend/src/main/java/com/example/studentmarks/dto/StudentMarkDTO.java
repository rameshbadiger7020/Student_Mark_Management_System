package com.example.studentmarks.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class StudentMarkDTO {

    private Integer studentId;

    @NotBlank(message = "Student name is required")
    private String studentName;

    @NotBlank(message = "Subject is required")
    private String subject;

    @NotNull(message = "Marks are required")
    @Min(value = 0, message = "Marks must be at least 0")
    @Max(value = 100, message = "Marks cannot exceed 100")
    private Integer marks;

    @NotNull(message = "Exam date is required")
    private LocalDate examDate;

    private String grade;
    private String status;

    public StudentMarkDTO() {
    }

    public StudentMarkDTO(Integer studentId, String studentName, String subject, Integer marks, LocalDate examDate) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.subject = subject;
        this.marks = marks;
        this.examDate = examDate;
        this.grade = computeGrade(marks);
        this.status = computeStatus(marks);
    }

    public static String computeGrade(Integer score) {
        if (score == null) {
            return "N/A";
        }
        int val = score;
        if (val >= 90) {
            return "A";
        } else if (val >= 80) {
            return "B";
        } else if (val >= 70) {
            return "C";
        } else if (val >= 60) {
            return "D";
        } else if (val >= 50) {
            return "E";
        } else {
            return "F";
        }
    }

    public static String computeStatus(Integer score) {
        if (score == null) {
            return "N/A";
        }
        return score >= 35 ? "Pass" : "Fail";
    }

    public final void calculateGradeAndStatus() {
        this.grade = computeGrade(this.marks);
        this.status = computeStatus(this.marks);
    }

    public Integer getStudentId() {
        return studentId;
    }

    public void setStudentId(Integer studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public Integer getMarks() {
        return marks;
    }

    public void setMarks(Integer marks) {
        this.marks = marks;
        calculateGradeAndStatus();
    }

    public LocalDate getExamDate() {
        return examDate;
    }

    public void setExamDate(LocalDate examDate) {
        this.examDate = examDate;
    }

    public String getGrade() {
        if (grade == null && marks != null) {
            calculateGradeAndStatus();
        }
        return grade;
    }

    public void setGrade(String grade) {
        this.grade = grade;
    }

    public String getStatus() {
        if (status == null && marks != null) {
            calculateGradeAndStatus();
        }
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
