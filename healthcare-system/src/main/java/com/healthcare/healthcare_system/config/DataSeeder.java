package com.healthcare.healthcare_system.config;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.healthcare.healthcare_system.entity.*;
import com.healthcare.healthcare_system.entity.Appointment.ApprovalStatus;
import com.healthcare.healthcare_system.entity.Payment.PaymentStatus;
import com.healthcare.healthcare_system.entity.ProductOrder.OrderStatus;
import com.healthcare.healthcare_system.entity.PurchasedHealthPlan.SubscriptionStatus;
import com.healthcare.healthcare_system.entity.User.Role;
import com.healthcare.healthcare_system.repository.*;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private PatientRepository patientRepository;
    @Autowired private DiagnosticTestRepository diagnosticTestRepository;
    @Autowired private DiagnosticCenterRepository diagnosticCenterRepository;
    @Autowired private HealthPlanRepository healthPlanRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private AppointmentRepository appointmentRepository;
    @Autowired private PrescriptionRepository prescriptionRepository;
    @Autowired private TestResultRepository testResultRepository;
    @Autowired private PurchasedHealthPlanRepository purchasedHealthPlanRepository;
    @Autowired private NotificationLogRepository notificationLogRepository;
    @Autowired private ProductOrderRepository productOrderRepository;
    @Autowired private AuditLogRepository auditLogRepository;
    @Autowired private ReviewRepository reviewRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            System.out.println(">>> DataSeeder: Database already has data. Skipping seed.");
            return;
        }

        System.out.println(">>> DataSeeder: Seeding database with sample data...");

        String encodedPassword = passwordEncoder.encode("password123");
        LocalDate today = LocalDate.now();

        // ═══════════════════════════════════════════
        // 1. USERS (1 admin + 10 users)
        // ═══════════════════════════════════════════
        User admin = new User("admin", encodedPassword, "admin@medibridge.com", Role.ADMIN, true, LocalDateTime.now());
        userRepository.save(admin);

        String[][] userData = {
            {"rahul_sharma",   "rahul.sharma@gmail.com"},
            {"priya_patel",    "priya.patel@gmail.com"},
            {"amit_singh",     "amit.singh@yahoo.com"},
            {"sneha_reddy",    "sneha.reddy@gmail.com"},
            {"vikram_joshi",   "vikram.joshi@outlook.com"},
            {"ananya_gupta",   "ananya.gupta@gmail.com"},
            {"rohan_mehta",    "rohan.mehta@yahoo.com"},
            {"kavitha_nair",   "kavitha.nair@gmail.com"},
            {"arjun_kumar",    "arjun.kumar@outlook.com"},
            {"divya_menon",    "divya.menon@gmail.com"},
        };

        List<User> users = new ArrayList<>();
        for (String[] u : userData) {
            User user = new User(u[0], encodedPassword, u[1], Role.USER, true, LocalDateTime.now().minusDays(new Random().nextInt(60)));
            users.add(userRepository.save(user));
        }

        // ═══════════════════════════════════════════
        // 2. PATIENTS (10 — one per user)
        // ═══════════════════════════════════════════
        String[][] patientData = {
            // name, phone, age, gender, email, bloodGroup, heightCm, weightKg, conditions, surgeries, allergies
            {"Rahul Sharma",   "9876543210", "28", "Male",   "rahul.sharma@gmail.com",   "B+",  "175", "72",  "",                    "",                     ""},
            {"Priya Patel",    "9876543211", "32", "Female", "priya.patel@gmail.com",     "A+",  "160", "58",  "Thyroid",             "",                     "Penicillin"},
            {"Amit Singh",     "9876543212", "45", "Male",   "amit.singh@yahoo.com",      "O+",  "170", "85",  "Diabetes, Hypertension", "Appendectomy (2018)", ""},
            {"Sneha Reddy",    "9876543213", "26", "Female", "sneha.reddy@gmail.com",     "AB+", "165", "55",  "",                    "",                     "Peanuts"},
            {"Vikram Joshi",   "9876543214", "38", "Male",   "vikram.joshi@outlook.com",  "A-",  "180", "90",  "Asthma",              "",                     "Dust, Pollen"},
            {"Ananya Gupta",   "9876543215", "29", "Female", "ananya.gupta@gmail.com",    "O-",  "158", "52",  "",                    "",                     ""},
            {"Rohan Mehta",    "9876543216", "55", "Male",   "rohan.mehta@yahoo.com",     "B-",  "172", "78",  "Cholesterol",         "Knee replacement (2022)", "Sulfa drugs"},
            {"Kavitha Nair",   "9876543217", "34", "Female", "kavitha.nair@gmail.com",    "AB-", "163", "62",  "",                    "",                     ""},
            {"Arjun Kumar",    "9876543218", "41", "Male",   "arjun.kumar@outlook.com",   "O+",  "178", "88",  "BP",                  "",                     "Aspirin"},
            {"Divya Menon",    "9876543219", "23", "Female", "divya.menon@gmail.com",     "A+",  "155", "48",  "",                    "",                     ""},
        };

        List<Patient> patients = new ArrayList<>();
        for (int i = 0; i < patientData.length; i++) {
            String[] d = patientData[i];
            double heightCm = Double.parseDouble(d[6]);
            double weightKg = Double.parseDouble(d[7]);
            double heightM = heightCm / 100.0;
            double bmi = Math.round((weightKg / (heightM * heightM)) * 10.0) / 10.0;

            Patient p = new Patient(d[0], d[1], Integer.parseInt(d[2]), d[3], d[4], d[5], heightCm, weightKg, bmi);
            p.setExistingConditions(d[8].isEmpty() ? null : d[8]);
            p.setPastSurgeries(d[9].isEmpty() ? null : d[9]);
            p.setAllergies(d[10].isEmpty() ? null : d[10]);
            p.setUser(users.get(i));
            patients.add(patientRepository.save(p));
        }

        // ═══════════════════════════════════════════
        // 3. DIAGNOSTIC TESTS (8)
        // ═══════════════════════════════════════════
        DiagnosticTest t1 = new DiagnosticTest("Complete Blood Count (CBC)", 450, "4.5-11.0", "10^3/uL", "Measures different components of blood including RBC, WBC, hemoglobin, and platelets.");
        DiagnosticTest t2 = new DiagnosticTest("Blood Sugar Fasting", 200, "70-100", "mg/dL", "Measures blood glucose level after an overnight fast.");
        DiagnosticTest t3 = new DiagnosticTest("Lipid Profile", 600, "Total <200", "mg/dL", "Measures cholesterol levels including HDL, LDL, and triglycerides.");
        DiagnosticTest t4 = new DiagnosticTest("Thyroid Panel (TSH, T3, T4)", 800, "0.4-4.0", "mIU/L", "Evaluates thyroid gland function.");
        DiagnosticTest t5 = new DiagnosticTest("Liver Function Test (LFT)", 550, "SGPT: 7-56", "U/L", "Assesses liver health by measuring enzymes and proteins.");
        DiagnosticTest t6 = new DiagnosticTest("Kidney Function Test (KFT)", 500, "Creatinine: 0.7-1.3", "mg/dL", "Evaluates kidney performance by measuring creatinine and urea.");
        DiagnosticTest t7 = new DiagnosticTest("Vitamin D Test", 700, "30-100", "ng/mL", "Measures vitamin D levels to check for deficiency.");
        DiagnosticTest t8 = new DiagnosticTest("HbA1c (Glycated Hemoglobin)", 650, "<5.7%", "%", "Provides average blood sugar level over past 2-3 months.");

        List<DiagnosticTest> tests = new ArrayList<>();
        for (DiagnosticTest t : List.of(t1, t2, t3, t4, t5, t6, t7, t8)) {
            tests.add(diagnosticTestRepository.save(t));
        }

        // ═══════════════════════════════════════════
        // 4. DIAGNOSTIC CENTERS (4)
        // ═══════════════════════════════════════════
        DiagnosticCenter c1 = new DiagnosticCenter("MediBridge Central Lab", "011-26543210", "42 MG Road, Connaught Place, New Delhi 110001", "central@medibridge.com", List.of("Blood Tests", "Imaging", "ECG", "X-Ray"));
        c1.setTests(new HashSet<>(List.of(tests.get(0), tests.get(1), tests.get(2), tests.get(3), tests.get(4), tests.get(5))));

        DiagnosticCenter c2 = new DiagnosticCenter("MediBridge South Diagnostics", "080-42345678", "15 Brigade Road, Bangalore 560025", "south@medibridge.com", List.of("Blood Tests", "Ultrasound", "CT Scan"));
        c2.setTests(new HashSet<>(List.of(tests.get(0), tests.get(1), tests.get(3), tests.get(6), tests.get(7))));

        DiagnosticCenter c3 = new DiagnosticCenter("MediBridge West Health Hub", "022-28765432", "78 Linking Road, Bandra, Mumbai 400050", "west@medibridge.com", List.of("Blood Tests", "MRI", "Pathology", "Endoscopy"));
        c3.setTests(new HashSet<>(List.of(tests.get(0), tests.get(2), tests.get(4), tests.get(5), tests.get(6))));

        DiagnosticCenter c4 = new DiagnosticCenter("MediBridge East Care Center", "033-24567890", "22 Park Street, Kolkata 700016", "east@medibridge.com", List.of("Blood Tests", "ECG", "Pulmonary Function", "Allergy Testing"));
        c4.setTests(new HashSet<>(List.of(tests.get(1), tests.get(2), tests.get(3), tests.get(5), tests.get(7))));

        List<DiagnosticCenter> centers = new ArrayList<>();
        for (DiagnosticCenter c : List.of(c1, c2, c3, c4)) {
            centers.add(diagnosticCenterRepository.save(c));
        }

        // ═══════════════════════════════════════════
        // 5. HEALTH PLANS (5)
        // ═══════════════════════════════════════════
        HealthPlan hp1 = new HealthPlan("Basic Care", "Essential health coverage for individuals.", 999, 90, List.of("2 Free Consultations", "10% off on blood tests", "Email support"));
        HealthPlan hp2 = new HealthPlan("Family Shield", "Comprehensive plan for the whole family.", 2499, 180, List.of("Unlimited Consultations", "20% off on all tests", "Priority appointments", "Family coverage up to 4 members"));
        HealthPlan hp3 = new HealthPlan("Senior Care Plus", "Tailored for patients aged 50+.", 1999, 365, List.of("Monthly health checkup", "Free Vitamin D & Sugar tests", "Dedicated care manager", "Emergency support"));
        HealthPlan hp4 = new HealthPlan("Wellness Pro", "Premium wellness and preventive care plan.", 3499, 365, List.of("All tests free once a quarter", "30% off on all diagnostics", "Annual full-body checkup", "Diet consultation", "Mental health support"));
        HealthPlan hp5 = new HealthPlan("Student Health", "Affordable health plan for students.", 499, 120, List.of("1 Free Consultation", "5% off on tests", "Telemedicine access"));

        List<HealthPlan> healthPlans = new ArrayList<>();
        for (HealthPlan hp : List.of(hp1, hp2, hp3, hp4, hp5)) {
            healthPlans.add(healthPlanRepository.save(hp));
        }

        // ═══════════════════════════════════════════
        // 6. PRODUCTS (6)
        // ═══════════════════════════════════════════
        String[][] productData = {
            {"Digital Thermometer",     "Accurate digital thermometer with LCD display.",      "Devices",      "350",  "120"},
            {"Pulse Oximeter",          "Fingertip pulse oximeter for SpO2 and heart rate.",   "Devices",      "899",  "80"},
            {"Vitamin D3 Supplements",  "60 capsules of 1000 IU Vitamin D3.",                  "Supplements",  "420",  "200"},
            {"Blood Pressure Monitor",  "Automatic digital BP monitor with memory function.",  "Devices",      "1599", "60"},
            {"First Aid Kit",           "Comprehensive 50-piece first aid kit.",                "Essentials",   "699",  "150"},
            {"Omega-3 Fish Oil",        "90 softgels of 1000mg Omega-3 fatty acids.",          "Supplements",  "550",  "180"},
        };

        List<Product> products = new ArrayList<>();
        for (String[] pd : productData) {
            Product product = new Product();
            product.setProductName(pd[0]);
            product.setDescription(pd[1]);
            product.setCategory(pd[2]);
            product.setPrice(Double.parseDouble(pd[3]));
            product.setStockQuantity(Integer.parseInt(pd[4]));
            product.setActive(true);
            products.add(productRepository.save(product));
        }

        // ═══════════════════════════════════════════
        // 7. APPOINTMENTS (15) — mix of statuses
        // ═══════════════════════════════════════════
        List<Appointment> appointments = new ArrayList<>();

        // Helper: create appointment
        Object[][] apptData = {
            // patientIdx, centerIdx, testIndices[], date offset (days ago), status
            {0, 0, new int[]{0, 1},    30, ApprovalStatus.APPROVED},
            {1, 1, new int[]{3},       28, ApprovalStatus.APPROVED},
            {2, 0, new int[]{1, 7},    25, ApprovalStatus.APPROVED},
            {3, 2, new int[]{0, 2},    22, ApprovalStatus.APPROVED},
            {4, 3, new int[]{2, 5},    20, ApprovalStatus.APPROVED},
            {5, 1, new int[]{6},       18, ApprovalStatus.APPROVED},
            {6, 0, new int[]{4, 5},    15, ApprovalStatus.REJECTED},
            {7, 2, new int[]{0},       12, ApprovalStatus.APPROVED},
            {8, 3, new int[]{1, 3, 7}, 10, ApprovalStatus.APPROVED},
            {9, 1, new int[]{6, 7},     8, ApprovalStatus.REJECTED},
            {0, 2, new int[]{2, 4},     5, ApprovalStatus.PENDING},
            {1, 0, new int[]{0, 5},     4, ApprovalStatus.PENDING},
            {2, 3, new int[]{3, 7},     3, ApprovalStatus.PENDING},
            {3, 1, new int[]{1, 6},     2, ApprovalStatus.PENDING},
            {4, 0, new int[]{0, 1, 2},  1, ApprovalStatus.PENDING},
        };

        for (Object[] a : apptData) {
            int pi = (int) a[0];
            int ci = (int) a[1];
            int[] ti = (int[]) a[2];
            int daysAgo = (int) a[3];
            ApprovalStatus status = (ApprovalStatus) a[4];

            Appointment appt = new Appointment();
            appt.setAppointmentDate(today.minusDays(daysAgo));
            appt.setApprovalStatus(status);
            appt.setPatient(patients.get(pi));
            appt.setDiagnosticCenter(centers.get(ci));

            Set<DiagnosticTest> apptTests = new HashSet<>();
            for (int idx : ti) {
                apptTests.add(tests.get(idx));
            }
            appt.setDiagnosticTests(apptTests);

            // Add payment for APPROVED appointments
            if (status == ApprovalStatus.APPROVED) {
                double totalCost = apptTests.stream().mapToDouble(DiagnosticTest::getTestPrice).sum();
                Payment payment = new Payment(totalCost, randomPaymentMode(), "TXN-APPT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(), LocalDateTime.now().minusDays(daysAgo).plusHours(2), PaymentStatus.SUCCESS);
                appt.setPayment(payment);
            }

            appointments.add(appointmentRepository.save(appt));
        }

        // ═══════════════════════════════════════════
        // 8. TEST RESULTS (10) — for approved appointments
        // ═══════════════════════════════════════════
        Object[][] testResultData = {
            // appointmentIdx, testIdx, reading, condition
            {0, 0, 7.2,   "Normal"},
            {0, 1, 92.0,  "Normal"},
            {1, 3, 3.5,   "Normal"},
            {2, 1, 135.0, "High"},
            {2, 7, 6.8,   "Pre-diabetic"},
            {3, 0, 12.5,  "High"},
            {3, 2, 245.0, "Borderline High"},
            {4, 2, 180.0, "Normal"},
            {5, 6, 18.0,  "Deficient"},
            {7, 0, 5.8,   "Normal"},
        };

        for (Object[] tr : testResultData) {
            TestResult result = new TestResult();
            result.setTestReading((double) tr[2]);
            result.setCondition((String) tr[3]);
            result.setAppointment(appointments.get((int) tr[0]));
            result.setDiagnosticTest(tests.get((int) tr[1]));
            testResultRepository.save(result);
        }

        // ═══════════════════════════════════════════
        // 9. PRESCRIPTIONS (10)
        // ═══════════════════════════════════════════
        Object[][] prescriptionData = {
            // patientIdx, appointmentIdx, daysAgo, diagnosis, notes, medicines[]
            {0, 0, 29, "Routine checkup - all normal", "Continue healthy lifestyle", new String[]{"Multivitamin 1x daily"}},
            {1, 1, 27, "Hypothyroidism", "Follow up in 6 weeks", new String[]{"Levothyroxine 50mcg", "Calcium 500mg"}},
            {2, 2, 24, "Type 2 Diabetes - elevated HbA1c", "Diet modification required", new String[]{"Metformin 500mg twice daily", "Glimepiride 1mg", "Vitamin B12"}},
            {3, 3, 21, "Mild anemia detected", "Recheck CBC in 4 weeks", new String[]{"Ferrous Sulfate 325mg", "Vitamin C 500mg"}},
            {4, 4, 19, "Elevated cholesterol", "Low-fat diet recommended", new String[]{"Atorvastatin 10mg", "Omega-3 supplement"}},
            {5, 5, 17, "Severe Vitamin D deficiency", "Sun exposure 20min daily", new String[]{"Cholecalciferol 60000 IU weekly", "Calcium Citrate 1000mg"}},
            {7, 7, 11, "General wellness check", "No concerns", new String[]{"Multivitamin", "Probiotics"}},
            {8, 8, 9,  "Thyroid and sugar screening", "Monitor levels quarterly", new String[]{"Thyronorm 25mcg", "Metformin 500mg"}},
            {2, 2, 24, "Hypertension management", "Salt restriction advised", new String[]{"Amlodipine 5mg", "Telmisartan 40mg", "Aspirin 75mg"}},
            {6, 6, 14, "Liver enzyme elevation", "Avoid alcohol, recheck in 2 weeks", new String[]{"Ursodeoxycholic acid 300mg", "Silymarin 140mg"}},
        };

        for (Object[] pd : prescriptionData) {
            Prescription rx = new Prescription();
            rx.setPrescriptionDate(today.minusDays((int) pd[2]));
            rx.setDiagnosis((String) pd[3]);
            rx.setNotes((String) pd[4]);
            rx.setMedicines(List.of((String[]) pd[5]));
            rx.setPatient(patients.get((int) pd[0]));
            rx.setAppointment(appointments.get((int) pd[1]));
            prescriptionRepository.save(rx);
        }

        // ═══════════════════════════════════════════
        // 10. PURCHASED HEALTH PLANS (6)
        // ═══════════════════════════════════════════
        Object[][] purchasedData = {
            // patientIdx, planIdx, daysAgo, status
            {0, 0, 60, SubscriptionStatus.ACTIVE},
            {1, 1, 45, SubscriptionStatus.ACTIVE},
            {2, 2, 90, SubscriptionStatus.ACTIVE},
            {4, 3, 30, SubscriptionStatus.ACTIVE},
            {5, 4, 100, SubscriptionStatus.EXPIRED},
            {8, 0, 50, SubscriptionStatus.CANCELLED},
        };

        for (Object[] ph : purchasedData) {
            int pi = (int) ph[0];
            int hi = (int) ph[1];
            int daysAgo = (int) ph[2];
            SubscriptionStatus status = (SubscriptionStatus) ph[3];

            HealthPlan plan = healthPlans.get(hi);
            LocalDate purchaseDate = today.minusDays(daysAgo);
            LocalDate startDate = purchaseDate;
            LocalDate endDate = purchaseDate.plusDays(plan.getValidityDays());

            PurchasedHealthPlan php = new PurchasedHealthPlan(purchaseDate, startDate, endDate, status);
            php.setPatient(patients.get(pi));
            php.setHealthPlan(plan);

            Payment payment = new Payment(plan.getPrice(), randomPaymentMode(), "TXN-PLAN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(), LocalDateTime.now().minusDays(daysAgo), PaymentStatus.SUCCESS);
            php.setPayment(payment);

            purchasedHealthPlanRepository.save(php);
        }

        // ═══════════════════════════════════════════
        // 11. PRODUCT ORDERS (5)
        // ═══════════════════════════════════════════
        Object[][] orderData = {
            // patientIdx, productIdx, qty, daysAgo, status
            {0, 0, 1, 20, OrderStatus.DELIVERED},
            {1, 2, 2, 15, OrderStatus.DELIVERED},
            {3, 1, 1, 10, OrderStatus.SHIPPED},
            {5, 4, 1,  5, OrderStatus.PROCESSING},
            {8, 3, 1,  3, OrderStatus.PROCESSING},
        };

        for (Object[] od : orderData) {
            int pi = (int) od[0];
            int pri = (int) od[1];
            int qty = (int) od[2];
            int daysAgo = (int) od[3];
            OrderStatus status = (OrderStatus) od[4];

            Product product = products.get(pri);
            double total = product.getPrice() * qty;

            ProductOrder order = new ProductOrder();
            order.setPatient(patients.get(pi));
            order.setProduct(product);
            order.setQuantity(qty);
            order.setTotalAmount(total);
            order.setShippingAddress(patients.get(pi).getName() + ", New Delhi, India 110001");
            order.setContactPhone(patients.get(pi).getPhoneNo());
            order.setOrderStatus(status);
            order.setOrderedAt(LocalDateTime.now().minusDays(daysAgo));
            order.setUpdatedAt(LocalDateTime.now().minusDays(daysAgo).plusHours(1));

            if (status == OrderStatus.SHIPPED || status == OrderStatus.DELIVERED) {
                order.setShippedAt(LocalDateTime.now().minusDays(daysAgo).plusDays(2));
            }
            if (status == OrderStatus.DELIVERED) {
                order.setDeliveredAt(LocalDateTime.now().minusDays(daysAgo).plusDays(5));
            }

            Payment payment = new Payment(total, randomPaymentMode(), "TXN-ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(), LocalDateTime.now().minusDays(daysAgo), PaymentStatus.SUCCESS);
            order.setPayment(payment);

            productOrderRepository.save(order);
        }

        // ═══════════════════════════════════════════
        // 12. NOTIFICATION LOGS (8)
        // ═══════════════════════════════════════════
        Object[][] notifData = {
            {0, 0, "APPOINTMENT_REMINDER", "Your appointment at MediBridge Central Lab is tomorrow.", 31},
            {1, 1, "APPOINTMENT_REMINDER", "Your appointment at MediBridge South Diagnostics is tomorrow.", 29},
            {2, 2, "TEST_RESULT",          "Your test results for Blood Sugar & HbA1c are ready.", 24},
            {3, 3, "TEST_RESULT",          "Your CBC test result is available. Please check your dashboard.", 21},
            {4, 4, "EMAIL",                "Your Lipid Profile report has been emailed to you.", 19},
            {5, 5, "APPOINTMENT_REMINDER", "Reminder: Follow-up appointment at South Diagnostics.", 17},
            {7, 7, "TEST_RESULT",          "Your CBC results from West Health Hub are ready.", 11},
            {8, 8, "EMAIL",                "Your prescription has been updated by your physician.", 9},
        };

        for (Object[] nd : notifData) {
            int pi = (int) nd[0];
            int ai = (int) nd[1];
            String type = (String) nd[2];
            String msg = (String) nd[3];
            int daysAgo = (int) nd[4];

            NotificationLog log = new NotificationLog(type, patients.get(pi).getEmail(), msg, LocalDateTime.now().minusDays(daysAgo), "SENT");
            log.setPatient(patients.get(pi));
            log.setAppointment(appointments.get(ai));
            notificationLogRepository.save(log);
        }

        // ═══════════════════════════════════════════
        // 13. AUDIT LOGS (5)
        // ═══════════════════════════════════════════
        auditLogRepository.save(new AuditLog("CREATE", "DIAGNOSTIC_CENTER", "1", "Created MediBridge Central Lab", "admin", "ADMIN"));
        auditLogRepository.save(new AuditLog("CREATE", "HEALTH_PLAN", "1", "Created Basic Care plan", "admin", "ADMIN"));
        auditLogRepository.save(new AuditLog("APPROVE", "APPOINTMENT", "1", "Approved appointment #1 for Rahul Sharma", "admin", "ADMIN"));
        auditLogRepository.save(new AuditLog("REJECT", "APPOINTMENT", "7", "Rejected appointment #7 for Rohan Mehta", "admin", "ADMIN"));
        auditLogRepository.save(new AuditLog("CREATE", "PRESCRIPTION", "1", "Created prescription #1 for patient #1", "admin", "ADMIN"));

        // ═══════════════════════════════════════════
        // 14. REVIEWS (3)
        // ═══════════════════════════════════════════
        Review r1 = new Review();
        r1.setUserId(users.get(0).getId());
        r1.setPatientName("Rahul Sharma");
        r1.setRating(5);
        r1.setComment("Excellent platform! Booking appointments and getting test results is so easy. Highly recommended.");
        reviewRepository.save(r1);

        Review r2 = new Review();
        r2.setUserId(users.get(2).getId());
        r2.setPatientName("Amit Singh");
        r2.setRating(4);
        r2.setComment("Very useful for managing my diabetes checkups. The prescription download feature is great.");
        reviewRepository.save(r2);

        Review r3 = new Review();
        r3.setUserId(users.get(5).getId());
        r3.setPatientName("Ananya Gupta");
        r3.setRating(5);
        r3.setComment("Love the health plans! The Student Health plan is perfect for me. Clean interface too.");
        reviewRepository.save(r3);

        System.out.println(">>> DataSeeder: Seeding complete!");
        System.out.println("    - 1 admin + 10 users (password: password123)");
        System.out.println("    - 10 patients, 8 tests, 4 centers, 5 health plans, 6 products");
        System.out.println("    - 15 appointments, 10 test results, 10 prescriptions");
        System.out.println("    - 6 purchased plans, 5 product orders, 8 notifications");
        System.out.println("    - 5 audit logs, 3 reviews");
    }

    private String randomPaymentMode() {
        String[] modes = {"UPI", "CREDIT_CARD", "DEBIT_CARD", "NET_BANKING"};
        return modes[new Random().nextInt(modes.length)];
    }
}
