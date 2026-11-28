package com.example.studentmarks;

import com.example.studentmarks.dto.StudentMarkDTO;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

import java.time.LocalDate;

class StudentMarkApplicationTests {

    @Test
    void testGradeCalculation() {
        StudentMarkDTO markA = new StudentMarkDTO(1, "Alice", "Java", 95, LocalDate.now());
        assertEquals("A", markA.getGrade());
        assertEquals("Pass", markA.getStatus());

        StudentMarkDTO markB = new StudentMarkDTO(2, "Bob", "Java", 85, LocalDate.now());
        assertEquals("B", markB.getGrade());
        assertEquals("Pass", markB.getStatus());

        StudentMarkDTO markC = new StudentMarkDTO(3, "Charlie", "Java", 72, LocalDate.now());
        assertEquals("C", markC.getGrade());
        assertEquals("Pass", markC.getStatus());

        StudentMarkDTO markD = new StudentMarkDTO(4, "David", "Java", 65, LocalDate.now());
        assertEquals("D", markD.getGrade());
        assertEquals("Pass", markD.getStatus());

        StudentMarkDTO markE = new StudentMarkDTO(5, "Eva", "Java", 52, LocalDate.now());
        assertEquals("E", markE.getGrade());
        assertEquals("Pass", markE.getStatus());

        StudentMarkDTO markF = new StudentMarkDTO(6, "Frank", "Java", 30, LocalDate.now());
        assertEquals("F", markF.getGrade());
        assertEquals("Fail", markF.getStatus());

        StudentMarkDTO markPassBorder = new StudentMarkDTO(7, "Grace", "Java", 35, LocalDate.now());
        assertEquals("Fail", markPassBorder.getGrade()); // < 50 is F
        assertEquals("Pass", markPassBorder.getStatus()); // >= 35 is Pass
    }
}
