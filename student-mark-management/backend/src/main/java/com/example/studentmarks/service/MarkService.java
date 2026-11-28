package com.example.studentmarks.service;

import com.example.studentmarks.dto.StudentMarkDTO;
import java.util.List;

public interface MarkService {
    StudentMarkDTO saveMark(StudentMarkDTO dto);
    List<StudentMarkDTO> getAllMarks();
    StudentMarkDTO getMarkById(Integer studentId);
    StudentMarkDTO updateMark(Integer studentId, StudentMarkDTO dto);
    void deleteMark(Integer studentId);
    List<StudentMarkDTO> getMarksByThreshold(Integer minMarks);
    List<StudentMarkDTO> getMarksBySubject(String subject);
    List<StudentMarkDTO> getTopScorers(int limit);
}
