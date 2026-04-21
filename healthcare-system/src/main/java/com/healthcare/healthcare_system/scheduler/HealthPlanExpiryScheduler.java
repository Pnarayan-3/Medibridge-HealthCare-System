package com.healthcare.healthcare_system.scheduler;

import java.time.LocalDate;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.healthcare.healthcare_system.entity.PurchasedHealthPlan;
import com.healthcare.healthcare_system.entity.PurchasedHealthPlan.SubscriptionStatus;
import com.healthcare.healthcare_system.repository.PurchasedHealthPlanRepository;

@Component
public class HealthPlanExpiryScheduler {

    private static final Logger log = LoggerFactory.getLogger(HealthPlanExpiryScheduler.class);

    @Autowired
    private PurchasedHealthPlanRepository purchasedHealthPlanRepository;

    @Scheduled(cron = "0 0 0 * * *")
    public void expireHealthPlans() {
        List<PurchasedHealthPlan> expiredPlans = purchasedHealthPlanRepository
                .findByStatusAndEndDateBefore(SubscriptionStatus.ACTIVE, LocalDate.now());

        for (PurchasedHealthPlan plan : expiredPlans) {
            plan.setStatus(SubscriptionStatus.EXPIRED);
        }

        if (!expiredPlans.isEmpty()) {
            purchasedHealthPlanRepository.saveAll(expiredPlans);
            log.info("Expired {} health plan(s).", expiredPlans.size());
        }
    }
}
