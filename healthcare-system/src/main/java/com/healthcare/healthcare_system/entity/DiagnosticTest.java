package com.healthcare.healthcare_system.entity;

import java.util.Set;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;

@Entity
@Table(name = "diagnostic_tests")
public class DiagnosticTest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String testName;

    private double testPrice;

    private String normalValue;

    private String units;

    @Column(length = 1000)
    private String description;

    @JsonIgnore
    @ManyToMany(mappedBy = "tests")
    private Set<DiagnosticCenter> diagnosticCenters;

    public DiagnosticTest() {
    }

    public DiagnosticTest(String testName, double testPrice, String normalValue, String units, String description) {
        this.testName = testName;
        this.testPrice = testPrice;
        this.normalValue = normalValue;
        this.units = units;
        this.description = description;
    }

    // Getters and Setters

    

    public String getTestName() {
        return testName;
    }

    public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public void setTestName(String testName) {
        this.testName = testName;
    }

    public double getTestPrice() {
        return testPrice;
    }

    public void setTestPrice(double testPrice) {
        this.testPrice = testPrice;
    }

    public String getNormalValue() {
        return normalValue;
    }

    public void setNormalValue(String normalValue) {
        this.normalValue = normalValue;
    }

    public String getUnits() {
        return units;
    }

    public void setUnits(String units) {
        this.units = units;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Set<DiagnosticCenter> getDiagnosticCenters() {
        return diagnosticCenters;
    }

    public void setDiagnosticCenters(Set<DiagnosticCenter> diagnosticCenters) {
        this.diagnosticCenters = diagnosticCenters;
    }
}