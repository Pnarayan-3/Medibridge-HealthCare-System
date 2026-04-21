package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.DiagnosticTestRepository;

@ExtendWith(MockitoExtension.class)
class TestServiceImplTest {

    @Mock
    private DiagnosticTestRepository diagnosticTestRepository;

    @InjectMocks
    private TestServiceImpl service;

    @Test
    void addTest_Null_ThrowsBadRequest() {
        assertThrows(BadRequestException.class,
                () -> service.addTest(null));
    }

    @Test
    void addTest_Valid_Saves() {
        DiagnosticTest test = new DiagnosticTest();
        when(diagnosticTestRepository.save(test)).thenReturn(test);

        DiagnosticTest result = service.addTest(test);

        assertNotNull(result);
    }

    @Test
    void updateTest_NullTest_ThrowsBadRequest() {
        assertThrows(BadRequestException.class,
                () -> service.updateTest(null));
    }

    @Test
    void updateTest_NullId_ThrowsBadRequest() {
        DiagnosticTest test = new DiagnosticTest();

        assertThrows(BadRequestException.class,
                () -> service.updateTest(test));
    }

    @Test
    void updateTest_NotFound_Throws() {
        DiagnosticTest test = new DiagnosticTest();
        test.setId(99);
        when(diagnosticTestRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.updateTest(test));
    }

    @Test
    void removeTest_NullTest_ThrowsBadRequest() {
        assertThrows(BadRequestException.class,
                () -> service.removeTest(null));
    }

    @Test
    void removeTest_NotFound_Throws() {
        DiagnosticTest test = new DiagnosticTest();
        test.setId(99);
        when(diagnosticTestRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.removeTest(test));
    }

    @Test
    void removeTest_Valid_DeletesAndReturns() {
        DiagnosticTest test = new DiagnosticTest();
        test.setId(1);
        DiagnosticTest existing = new DiagnosticTest();
        existing.setId(1);
        when(diagnosticTestRepository.findById(1)).thenReturn(Optional.of(existing));

        DiagnosticTest result = service.removeTest(test);

        assertNotNull(result);
        verify(diagnosticTestRepository).delete(existing);
    }

    @Test
    void viewAllTest_NoCriteria_ReturnsAll() {
        when(diagnosticTestRepository.findAll()).thenReturn(List.of(new DiagnosticTest()));

        List<DiagnosticTest> result = service.viewAllTest(null);

        assertEquals(1, result.size());
    }

    @Test
    void viewAllTest_WithCriteria_FiltersResults() {
        DiagnosticTest t1 = new DiagnosticTest();
        t1.setTestName("Blood Test");
        t1.setNormalValue("normal");
        t1.setUnits("mg/dL");

        DiagnosticTest t2 = new DiagnosticTest();
        t2.setTestName("X-Ray");
        t2.setNormalValue("clear");
        t2.setUnits("N/A");

        when(diagnosticTestRepository.findAll()).thenReturn(List.of(t1, t2));

        List<DiagnosticTest> result = service.viewAllTest("blood");

        assertEquals(1, result.size());
        assertEquals("Blood Test", result.get(0).getTestName());
    }
}
