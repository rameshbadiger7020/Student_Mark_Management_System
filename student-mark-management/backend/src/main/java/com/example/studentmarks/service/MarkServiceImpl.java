package com.example.studentmarks.service;

import com.example.studentmarks.dto.StudentMarkDTO;
import com.example.studentmarks.entity.StudentMark;
import com.example.studentmarks.exception.ResourceNotFoundException;
import com.example.studentmarks.repository.MarkRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class MarkServiceImpl implements MarkService {

    private final MarkRepository markRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public MarkServiceImpl(MarkRepository markRepository) {
        this.markRepository = markRepository;
    }

    @Override
    public StudentMarkDTO saveMark(StudentMarkDTO dto) {
        StudentMark entity = mapToEntity(dto);
        // Automatically assign the lowest available sequential ID (fills gaps when an ID was deleted)
        if (entity.getStudentId() == null || entity.getStudentId() <= 0) {
            entity.setStudentId(findNextAvailableId());
        }
        entityManager.persist(entity);
        entityManager.flush();
        return mapToDTO(entity);
    }

    /**
     * Finds the lowest available positive integer ID starting from 1.
     * For example, if IDs [1, 2, 3, 4, 5, 6, 8] exist, ID 7 will be chosen.
     */
    private synchronized Integer findNextAvailableId() {
        List<Integer> existingIds = markRepository.findAll()
                .stream()
                .map(StudentMark::getStudentId)
                .filter(id -> id != null && id > 0)
                .sorted()
                .toList();

        int expected = 1;
        for (Integer id : existingIds) {
            if (id == expected) {
                expected++;
            } else if (id > expected) {
                return expected;
            }
        }
        return expected;
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentMarkDTO> getAllMarks() {
        return markRepository.findAll(Sort.by(Sort.Direction.ASC, "studentId"))
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public StudentMarkDTO getMarkById(Integer studentId) {
        StudentMark entity = markRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student mark record not found with ID: " + studentId));
        return mapToDTO(entity);
    }

    @Override
    public StudentMarkDTO updateMark(Integer studentId, StudentMarkDTO dto) {
        StudentMark existing = markRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student mark record not found with ID: " + studentId));

        existing.setStudentName(dto.getStudentName());
        existing.setSubject(dto.getSubject());
        existing.setMarks(dto.getMarks());
        existing.setExamDate(dto.getExamDate());

        StudentMark updated = markRepository.save(existing);
        return mapToDTO(updated);
    }

    @Override
    public void deleteMark(Integer studentId) {
        if (!markRepository.existsById(studentId)) {
            throw new ResourceNotFoundException("Student mark record not found with ID: " + studentId);
        }
        markRepository.deleteById(studentId);
        resequenceIds();
    }

    /**
     * Re-sequences all student IDs sequentially (1, 2, 3, ...) with zero gaps.
     * When any student (e.g. ID 7) is deleted, all subsequent IDs shift down seamlessly.
     */
    @Transactional
    public synchronized void resequenceIds() {
        entityManager.flush();
        entityManager.clear();
        List<StudentMark> allMarks = markRepository.findAll(Sort.by(Sort.Direction.ASC, "studentId"));
        int expectedId = 1;
        for (StudentMark mark : allMarks) {
            if (!mark.getStudentId().equals(expectedId)) {
                entityManager.createNativeQuery(
                        "UPDATE student_marks SET studentid = :newId WHERE studentid = :oldId"
                )
                .setParameter("newId", expectedId)
                .setParameter("oldId", mark.getStudentId())
                .executeUpdate();
            }
            expectedId++;
        }
        entityManager.flush();
        entityManager.clear();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentMarkDTO> getMarksByThreshold(Integer minMarks) {
        if (minMarks == null) {
            minMarks = 0;
        }
        return markRepository.findByMarksGreaterThanEqual(minMarks)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentMarkDTO> getMarksBySubject(String subject) {
        if (subject == null || subject.trim().isEmpty()) {
            return getAllMarks();
        }
        return markRepository.findBySubjectIgnoreCase(subject.trim())
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentMarkDTO> getTopScorers(int limit) {
        if (limit <= 0) {
            limit = 5;
        }
        Pageable pageable = PageRequest.of(0, limit);
        return markRepository.findByOrderByMarksDesc(pageable)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private StudentMarkDTO mapToDTO(StudentMark entity) {
        return new StudentMarkDTO(
                entity.getStudentId(),
                entity.getStudentName(),
                entity.getSubject(),
                entity.getMarks(),
                entity.getExamDate()
        );
    }

    private StudentMark mapToEntity(StudentMarkDTO dto) {
        return new StudentMark(
                dto.getStudentId(),
                dto.getStudentName(),
                dto.getSubject(),
                dto.getMarks(),
                dto.getExamDate()
        );
    }
}
