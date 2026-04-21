package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.DiagnosticCenterRepository;
import com.healthcare.healthcare_system.repository.DiagnosticTestRepository;

@ExtendWith(MockitoExtension.class)
class DiagnosticTestServiceImplTest {

    @Mock private DiagnosticTestRepository diagnosticTestRepository;
    @Mock private DiagnosticCenterRepository diagnosticCenterRepository;

    @InjectMocks
    private DiagnosticTestServiceImpl service;

    @Test
    void getAllTest_ReturnsList() {
        when(diagnosticTestRepository.findAll()).thenReturn(List.of(new DiagnosticTest()));

        assertEquals(1, service.getAllTest().size());
    }

    @Test
    void addNewTest_NullTest_ThrowsBadRequest() {
        assertThrows(BadRequestException.class,
                () -> service.addNewTest(null));
    }

    @Test
    void addNewTest_ValidTest_Saves() {
        DiagnosticTest test = new DiagnosticTest();
        when(diagnosticTestRepository.save(test)).thenReturn(test);

        DiagnosticTest result = service.addNewTest(test);

        assertNotNull(result);
        verify(diagnosticTestRepository).save(test);
    }

    @Test
    void getDiagnosticTestById_NotFound_Throws() {
        when(diagnosticTestRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.getDiagnosticTestById(99));
    }

    @Test
    void updateTestDetail_NullId_ThrowsBadRequest() {
        DiagnosticTest test = new DiagnosticTest();

        assertThrows(BadRequestException.class,
                () -> service.updateTestDetail(test));
    }

    @Test
    void updateTestDetail_NotFound_Throws() {
        DiagnosticTest test = new DiagnosticTest();
        test.setId(99);
        when(diagnosticTestRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.updateTestDetail(test));
    }

    @Test
    void removeTestFromDiagnosticCenter_NotAssociated_Throws() {
        DiagnosticCenter center = new DiagnosticCenter();
        center.setId(1);
        center.setTests(new HashSet<>());

        DiagnosticTest test = new DiagnosticTest();
        test.setId(2);
        test.setDiagnosticCenters(new HashSet<>());

        when(diagnosticCenterRepository.findById(1)).thenReturn(Optional.of(center));
        when(diagnosticTestRepository.findById(2)).thenReturn(Optional.of(test));

        assertThrows(ResourceNotFoundException.class,
                () -> service.removeTestFromDiagnosticCenter(1, test));
    }

    @Test
    void viewTestByName_NotFound_Throws() {
        when(diagnosticTestRepository.findByTestName("Unknown")).thenReturn(null);

        assertThrows(ResourceNotFoundException.class,
                () -> service.viewTestByName("Unknown"));
    }

    @Test
    void getTestsOfDiagnosticCenter_Empty_Throws() {
        when(diagnosticTestRepository.findByDiagnosticCenters_Id(99)).thenReturn(List.of());

        assertThrows(ResourceNotFoundException.class,
                () -> service.getTestsOfDiagnosticCenter(99));
    }
}
