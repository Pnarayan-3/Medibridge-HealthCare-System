package com.healthcare.healthcare_system.entity;

import java.util.List;

import jakarta.persistence.*;

@Entity
@Table(name = "health_plans")
public class HealthPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true)
    private String planName;

    @Column(length = 1000)
    private String description;

    private double price;

    private Integer validityDays;

    private boolean active = true;

    @ElementCollection
    @CollectionTable(
        name = "health_plan_benefits",
        joinColumns = @JoinColumn(name = "health_plan_id")
    )
    @Column(name = "benefit")
    private List<String> benefits;

    public HealthPlan() {
    }

    public HealthPlan(String planName, String description, double price, Integer validityDays, List<String> benefits) {
        this.planName = planName;
        this.description = description;
        this.price = price;
        this.validityDays = validityDays;
        this.benefits = benefits;
        this.active = true;
    }

    public void setId(Integer id) {
        this.id = id;
    }
    
    public Integer getId() {
        return id;
    }

    public String getPlanName() {
        return planName;
    }

    public void setPlanName(String planName) {
        this.planName = planName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        this.price = price;
    }

    public Integer getValidityDays() {
        return validityDays;
    }

    public void setValidityDays(Integer validityDays) {
        this.validityDays = validityDays;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public List<String> getBenefits() {
        return benefits;
    }

    public void setBenefits(List<String> benefits) {
        this.benefits = benefits;
    }
}