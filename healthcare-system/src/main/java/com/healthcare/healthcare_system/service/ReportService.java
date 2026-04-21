package com.healthcare.healthcare_system.service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.Appointment.ApprovalStatus;
import com.healthcare.healthcare_system.entity.ProductOrder;
import com.healthcare.healthcare_system.entity.PurchasedHealthPlan;
import com.healthcare.healthcare_system.repository.AppointmentRepository;
import com.healthcare.healthcare_system.repository.ProductOrderRepository;
import com.healthcare.healthcare_system.repository.PurchasedHealthPlanRepository;

import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;

@Service
public class ReportService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private ProductOrderRepository productOrderRepository;

    @Autowired
    private PurchasedHealthPlanRepository purchasedHealthPlanRepository;

    private static final Font TITLE_FONT = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Color.DARK_GRAY);
    private static final Font SECTION_FONT = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, new Color(44, 62, 80));
    private static final Font HEADER_FONT = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.WHITE);
    private static final Font CELL_FONT = FontFactory.getFont(FontFactory.HELVETICA, 9);
    private static final Font SUMMARY_LABEL = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11);
    private static final Font SUMMARY_VALUE = FontFactory.getFont(FontFactory.HELVETICA, 11);
    private static final Color HEADER_BG = new Color(41, 128, 185);
    private static final Color ROW_ALT_BG = new Color(235, 245, 251);

    public byte[] generateMonthlyReport(int year, int month) {
        YearMonth ym = YearMonth.of(year, month);
        LocalDate startDate = ym.atDay(1);
        LocalDate endDate = ym.atEndOfMonth();
        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        List<Appointment> appointments = appointmentRepository.findByAppointmentDateBetween(startDate, endDate);
        List<ProductOrder> productOrders = productOrderRepository.findByOrderedAtBetween(startDateTime, endDateTime);
        List<PurchasedHealthPlan> healthPlanPurchases = purchasedHealthPlanRepository.findByPurchaseDateBetween(startDate, endDate);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            String monthName = ym.getMonth().name().charAt(0) + ym.getMonth().name().substring(1).toLowerCase();

            // ── Title ──
            Paragraph title = new Paragraph("MediBridge Monthly Report", TITLE_FONT);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            Paragraph subtitle = new Paragraph(monthName + " " + year, SECTION_FONT);
            subtitle.setAlignment(Element.ALIGN_CENTER);
            subtitle.setSpacingAfter(20);
            document.add(subtitle);

            Paragraph generated = new Paragraph("Generated: " + LocalDate.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy")), CELL_FONT);
            generated.setAlignment(Element.ALIGN_RIGHT);
            generated.setSpacingAfter(15);
            document.add(generated);

            // ═══════════════════════════════════════
            // SECTION 1: APPOINTMENT SUMMARY
            // ═══════════════════════════════════════
            document.add(sectionTitle("1. Appointment Summary"));

            long totalAppointments = appointments.size();
            long approved = appointments.stream().filter(a -> a.getApprovalStatus() == ApprovalStatus.APPROVED).count();
            long pending = appointments.stream().filter(a -> a.getApprovalStatus() == ApprovalStatus.PENDING).count();
            long rejected = appointments.stream().filter(a -> a.getApprovalStatus() == ApprovalStatus.REJECTED).count();

            PdfPTable summaryTable = new PdfPTable(2);
            summaryTable.setWidthPercentage(60);
            summaryTable.setHorizontalAlignment(Element.ALIGN_LEFT);
            summaryTable.setSpacingAfter(10);
            addSummaryRow(summaryTable, "Total Appointments", String.valueOf(totalAppointments));
            addSummaryRow(summaryTable, "Approved", String.valueOf(approved));
            addSummaryRow(summaryTable, "Pending", String.valueOf(pending));
            addSummaryRow(summaryTable, "Rejected", String.valueOf(rejected));
            document.add(summaryTable);

            // Appointment details table
            if (!appointments.isEmpty()) {
                PdfPTable appTable = new PdfPTable(new float[]{8, 20, 25, 18, 14, 15});
                appTable.setWidthPercentage(100);
                appTable.setSpacingAfter(20);
                addHeaderCell(appTable, "ID");
                addHeaderCell(appTable, "Patient");
                addHeaderCell(appTable, "Diagnostic Center");
                addHeaderCell(appTable, "Date");
                addHeaderCell(appTable, "Status");
                addHeaderCell(appTable, "Payment (₹)");

                int row = 0;
                for (Appointment a : appointments) {
                    Color bg = (row % 2 == 0) ? Color.WHITE : ROW_ALT_BG;
                    String patientName = a.getPatient() != null ? a.getPatient().getName() : "N/A";
                    String centerName = a.getDiagnosticCenter() != null ? a.getDiagnosticCenter().getName() : "N/A";
                    String date = a.getAppointmentDate() != null ? a.getAppointmentDate().format(DateTimeFormatter.ofPattern("dd MMM yyyy")) : "N/A";
                    String status = a.getApprovalStatus() != null ? a.getApprovalStatus().name() : "N/A";
                    double amount = (a.getPayment() != null) ? a.getPayment().getAmount() : 0;

                    addDataCell(appTable, String.valueOf(a.getId()), bg);
                    addDataCell(appTable, patientName, bg);
                    addDataCell(appTable, centerName, bg);
                    addDataCell(appTable, date, bg);
                    addDataCell(appTable, status, bg);
                    addDataCell(appTable, String.format("%.2f", amount), bg);
                    row++;
                }
                document.add(appTable);
            }

            // ═══════════════════════════════════════
            // SECTION 2: REVENUE SUMMARY
            // ═══════════════════════════════════════
            document.add(sectionTitle("2. Revenue Summary"));

            double appointmentRevenue = appointments.stream()
                    .filter(a -> a.getPayment() != null)
                    .mapToDouble(a -> a.getPayment().getAmount())
                    .sum();

            double productRevenue = productOrders.stream()
                    .mapToDouble(ProductOrder::getTotalAmount)
                    .sum();

            double healthPlanRevenue = healthPlanPurchases.stream()
                    .filter(p -> p.getPayment() != null)
                    .mapToDouble(p -> p.getPayment().getAmount())
                    .sum();

            double totalRevenue = appointmentRevenue + productRevenue + healthPlanRevenue;

            PdfPTable revTable = new PdfPTable(2);
            revTable.setWidthPercentage(60);
            revTable.setHorizontalAlignment(Element.ALIGN_LEFT);
            revTable.setSpacingAfter(10);
            addSummaryRow(revTable, "Appointment Revenue", String.format("₹ %.2f", appointmentRevenue));
            addSummaryRow(revTable, "Product Order Revenue", String.format("₹ %.2f", productRevenue));
            addSummaryRow(revTable, "Health Plan Revenue", String.format("₹ %.2f", healthPlanRevenue));

            PdfPCell totalLabel = new PdfPCell(new Phrase("Total Revenue", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12)));
            totalLabel.setBorderWidth(1);
            totalLabel.setPadding(6);
            totalLabel.setBackgroundColor(new Color(230, 230, 230));
            revTable.addCell(totalLabel);

            PdfPCell totalValue = new PdfPCell(new Phrase(String.format("₹ %.2f", totalRevenue), FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12)));
            totalValue.setBorderWidth(1);
            totalValue.setPadding(6);
            totalValue.setBackgroundColor(new Color(230, 230, 230));
            revTable.addCell(totalValue);

            document.add(revTable);

            // ═══════════════════════════════════════
            // SECTION 3: PRODUCT ORDERS
            // ═══════════════════════════════════════
            document.add(sectionTitle("3. Product Orders (" + productOrders.size() + ")"));

            if (!productOrders.isEmpty()) {
                PdfPTable ordTable = new PdfPTable(new float[]{8, 20, 22, 10, 15, 15, 10});
                ordTable.setWidthPercentage(100);
                ordTable.setSpacingAfter(20);
                addHeaderCell(ordTable, "ID");
                addHeaderCell(ordTable, "Patient");
                addHeaderCell(ordTable, "Product");
                addHeaderCell(ordTable, "Qty");
                addHeaderCell(ordTable, "Amount (₹)");
                addHeaderCell(ordTable, "Ordered At");
                addHeaderCell(ordTable, "Status");

                int row = 0;
                for (ProductOrder o : productOrders) {
                    Color bg = (row % 2 == 0) ? Color.WHITE : ROW_ALT_BG;
                    String patient = o.getPatient() != null ? o.getPatient().getName() : "N/A";
                    String product = o.getProduct() != null ? o.getProduct().getProductName() : "N/A";
                    String orderedAt = o.getOrderedAt() != null ? o.getOrderedAt().format(DateTimeFormatter.ofPattern("dd MMM yyyy")) : "N/A";

                    addDataCell(ordTable, String.valueOf(o.getId()), bg);
                    addDataCell(ordTable, patient, bg);
                    addDataCell(ordTable, product, bg);
                    addDataCell(ordTable, String.valueOf(o.getQuantity()), bg);
                    addDataCell(ordTable, String.format("%.2f", o.getTotalAmount()), bg);
                    addDataCell(ordTable, orderedAt, bg);
                    addDataCell(ordTable, o.getOrderStatus() != null ? o.getOrderStatus().name() : "N/A", bg);
                    row++;
                }
                document.add(ordTable);
            }

            // ═══════════════════════════════════════
            // SECTION 4: HEALTH PLAN PURCHASES
            // ═══════════════════════════════════════
            document.add(sectionTitle("4. Health Plan Purchases (" + healthPlanPurchases.size() + ")"));

            if (!healthPlanPurchases.isEmpty()) {
                PdfPTable hpTable = new PdfPTable(new float[]{8, 20, 25, 18, 14, 15});
                hpTable.setWidthPercentage(100);
                hpTable.setSpacingAfter(20);
                addHeaderCell(hpTable, "ID");
                addHeaderCell(hpTable, "Patient");
                addHeaderCell(hpTable, "Plan Name");
                addHeaderCell(hpTable, "Purchase Date");
                addHeaderCell(hpTable, "Status");
                addHeaderCell(hpTable, "Payment (₹)");

                int row = 0;
                for (PurchasedHealthPlan p : healthPlanPurchases) {
                    Color bg = (row % 2 == 0) ? Color.WHITE : ROW_ALT_BG;
                    String patient = p.getPatient() != null ? p.getPatient().getName() : "N/A";
                    String planName = p.getHealthPlan() != null ? p.getHealthPlan().getPlanName() : "N/A";
                    String purchaseDate = p.getPurchaseDate() != null ? p.getPurchaseDate().format(DateTimeFormatter.ofPattern("dd MMM yyyy")) : "N/A";
                    String status = p.getStatus() != null ? p.getStatus().name() : "N/A";
                    double amount = (p.getPayment() != null) ? p.getPayment().getAmount() : 0;

                    addDataCell(hpTable, String.valueOf(p.getId()), bg);
                    addDataCell(hpTable, patient, bg);
                    addDataCell(hpTable, planName, bg);
                    addDataCell(hpTable, purchaseDate, bg);
                    addDataCell(hpTable, status, bg);
                    addDataCell(hpTable, String.format("%.2f", amount), bg);
                    row++;
                }
                document.add(hpTable);
            }

            // ── Center-wise Breakdown ──
            document.add(sectionTitle("5. Center-wise Appointment Breakdown"));

            var centerGroups = appointments.stream()
                    .filter(a -> a.getDiagnosticCenter() != null)
                    .collect(Collectors.groupingBy(a -> a.getDiagnosticCenter().getName()));

            PdfPTable centerTable = new PdfPTable(new float[]{40, 15, 15, 15, 15});
            centerTable.setWidthPercentage(100);
            centerTable.setSpacingAfter(20);
            addHeaderCell(centerTable, "Center");
            addHeaderCell(centerTable, "Total");
            addHeaderCell(centerTable, "Approved");
            addHeaderCell(centerTable, "Pending");
            addHeaderCell(centerTable, "Rejected");

            int row = 0;
            for (var entry : centerGroups.entrySet()) {
                Color bg = (row % 2 == 0) ? Color.WHITE : ROW_ALT_BG;
                List<Appointment> group = entry.getValue();
                long cApproved = group.stream().filter(a -> a.getApprovalStatus() == ApprovalStatus.APPROVED).count();
                long cPending = group.stream().filter(a -> a.getApprovalStatus() == ApprovalStatus.PENDING).count();
                long cRejected = group.stream().filter(a -> a.getApprovalStatus() == ApprovalStatus.REJECTED).count();

                addDataCell(centerTable, entry.getKey(), bg);
                addDataCell(centerTable, String.valueOf(group.size()), bg);
                addDataCell(centerTable, String.valueOf(cApproved), bg);
                addDataCell(centerTable, String.valueOf(cPending), bg);
                addDataCell(centerTable, String.valueOf(cRejected), bg);
                row++;
            }

            if (centerGroups.isEmpty()) {
                PdfPCell emptyCell = new PdfPCell(new Phrase("No appointments for this month", CELL_FONT));
                emptyCell.setColspan(5);
                emptyCell.setPadding(8);
                emptyCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                centerTable.addCell(emptyCell);
            }

            document.add(centerTable);

            document.close();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF report", e);
        }

        return out.toByteArray();
    }

    // ── Helper Methods ──

    private Paragraph sectionTitle(String text) {
        Paragraph p = new Paragraph(text, SECTION_FONT);
        p.setSpacingBefore(15);
        p.setSpacingAfter(8);
        return p;
    }

    private void addHeaderCell(PdfPTable table, String text) {
        PdfPCell cell = new PdfPCell(new Phrase(text, HEADER_FONT));
        cell.setBackgroundColor(HEADER_BG);
        cell.setPadding(6);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        table.addCell(cell);
    }

    private void addDataCell(PdfPTable table, String text, Color bg) {
        PdfPCell cell = new PdfPCell(new Phrase(text, CELL_FONT));
        cell.setBackgroundColor(bg);
        cell.setPadding(5);
        table.addCell(cell);
    }

    private void addSummaryRow(PdfPTable table, String label, String value) {
        PdfPCell lCell = new PdfPCell(new Phrase(label, SUMMARY_LABEL));
        lCell.setBorderWidth(0.5f);
        lCell.setPadding(5);
        table.addCell(lCell);

        PdfPCell vCell = new PdfPCell(new Phrase(value, SUMMARY_VALUE));
        vCell.setBorderWidth(0.5f);
        vCell.setPadding(5);
        table.addCell(vCell);
    }
}
