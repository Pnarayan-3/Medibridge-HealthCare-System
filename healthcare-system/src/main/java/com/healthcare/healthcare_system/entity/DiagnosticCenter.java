package com.healthcare.healthcare_system.entity;

import java.util.List;
import java.util.Set;

import jakarta.persistence.*;

@Entity
@Table(name = "diagnostic_centers")
public class DiagnosticCenter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String name;

    private String contactNo;

    private String address;

    private String contactEmail;

    @ElementCollection
    @CollectionTable(
        name = "diagnostic_center_services",
        joinColumns = @JoinColumn(name = "center_id")
    )
    @Column(name = "service")
    private List<String> servicesOffered;

    @ManyToMany
    @JoinTable(
        name = "center_tests",
        joinColumns = @JoinColumn(name = "center_id"),
        inverseJoinColumns = @JoinColumn(name = "test_id")
    )
    private Set<DiagnosticTest> tests;

    public DiagnosticCenter() {
    }

    public DiagnosticCenter(String name, String contactNo, String address, String contactEmail,
                            List<String> servicesOffered) {
        this.name = name;
        this.contactNo = contactNo;
        this.address = address;
        this.contactEmail = contactEmail;
        this.servicesOffered = servicesOffered;
    }

    public Integer getId() {
        return id;
    }
    
    public void setId(Integer id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getContactNo() {
        return contactNo;
    }

    public void setContactNo(String contactNo) {
        this.contactNo = contactNo;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public void setContactEmail(String contactEmail) {
        this.contactEmail = contactEmail;
    }

    public List<String> getServicesOffered() {
        return servicesOffered;
    }

    public void setServicesOffered(List<String> servicesOffered) {
        this.servicesOffered = servicesOffered;
    }

    public Set<DiagnosticTest> getTests() {
        return tests;
    }

    public void setTests(Set<DiagnosticTest> tests) {
        this.tests = tests;
    }
}