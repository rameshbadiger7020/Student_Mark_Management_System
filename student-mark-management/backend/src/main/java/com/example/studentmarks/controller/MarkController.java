package com.example.studentmarks.controller;

import com.example.studentmarks.dto.StudentMarkDTO;
import com.example.studentmarks.service.MarkService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/marks")
@CrossOrigin(origins = "*")
public class MarkController {

    private final MarkService markService;

    public MarkController(MarkService markService) {
        this.markService = markService;
    }

    @PostMapping
    public ResponseEntity<StudentMarkDTO> createMark(@Valid @RequestBody StudentMarkDTO dto) {
        StudentMarkDTO created = markService.saveMark(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<StudentMarkDTO>> getAllMarks() {
        List<StudentMarkDTO> marks = markService.getAllMarks();
        return new ResponseEntity<>(marks, HttpStatus.OK);
    }

    @GetMapping("/{studentId}")
    public ResponseEntity<StudentMarkDTO> getMarkById(@PathVariable Integer studentId) {
        StudentMarkDTO mark = markService.getMarkById(studentId);
        return new ResponseEntity<>(mark, HttpStatus.OK);
    }

    @PutMapping("/{studentId}")
    public ResponseEntity<StudentMarkDTO> updateMark(
            @PathVariable Integer studentId,
            @Valid @RequestBody StudentMarkDTO dto) {
        StudentMarkDTO updated = markService.updateMark(studentId, dto);
        return new ResponseEntity<>(updated, HttpStatus.OK);
    }

    @DeleteMapping("/{studentId}")
    public ResponseEntity<Map<String, Object>> deleteMark(@PathVariable Integer studentId) {
        markService.deleteMark(studentId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Student mark record deleted successfully");
        response.put("deletedStudentId", studentId);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @GetMapping("/reports/threshold")
    public ResponseEntity<List<StudentMarkDTO>> getMarksByThreshold(
            @RequestParam(name = "minMarks", defaultValue = "75") Integer minMarks) {
        List<StudentMarkDTO> list = markService.getMarksByThreshold(minMarks);
        return new ResponseEntity<>(list, HttpStatus.OK);
    }

    @GetMapping("/reports/subject")
    public ResponseEntity<List<StudentMarkDTO>> getMarksBySubject(
            @RequestParam(name = "subject") String subject) {
        List<StudentMarkDTO> list = markService.getMarksBySubject(subject);
        return new ResponseEntity<>(list, HttpStatus.OK);
    }

    @GetMapping("/reports/top")
    public ResponseEntity<List<StudentMarkDTO>> getTopScorers(
            @RequestParam(name = "limit", defaultValue = "5") int limit) {
        List<StudentMarkDTO> list = markService.getTopScorers(limit);
        return new ResponseEntity<>(list, HttpStatus.OK);
    }
}
