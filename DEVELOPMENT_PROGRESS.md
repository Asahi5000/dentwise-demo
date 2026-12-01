# DentWise Development Progress

## Completed
- [x] React + Vite project initialization
- [x] Tailwind CSS configuration
- [x] Application dependency setup
- [x] Base application folder structure
- [x] Responsive dashboard layout
- [x] Collapsible desktop sidebar
- [x] Mobile navigation
- [x] Header and profile controls
- [x] Dashboard metrics
- [x] Revenue chart
- [x] Queue overview
- [x] Today's appointments table
- [x] React Router setup
- [x] Login, registration, and password recovery screens
- [x] Demo protected-route session flow
- [x] Appointment calendar with day, week, month, and list views
- [x] Appointment registration and rescheduling
- [x] Existing/new patient appointment selection
- [x] Dentist and dental service assignment
- [x] Automatic service duration calculation
- [x] Available-slot and overlap validation
- [x] Dentist working schedules and breaks
- [x] Appointment status management and history
- [x] Appointment details modal
- [x] Responsive appointment management
- [x] Patient directory and search
- [x] Patient registration, editing, removal, profile, and appointment history
- [x] Persistent browser development data layer
- [x] Queue dashboard and live queue state
- [x] Daily DW queue number generation and duplicate prevention
- [x] Appointment and walk-in check-in
- [x] Dentist-specific queue actions
- [x] Call, serve, complete, skip, recall, and cancel actions
- [x] Queue history filters and patient tracking
- [x] Supabase Realtime preparation via queue change broadcast
- [x] Digital dental chart with persistent tooth statuses and notes
- [x] Queue skip and recall actions verified
- [x] Queue check-in modal verified
- [x] Odontogram status and save actions verified
- [x] Dental record and treatment plan data repository
- [x] Chronological dental record timeline
- [x] Tooth-specific dental record findings
- [x] Multiple-procedure treatment plans
- [x] Treatment status and cost summaries
- [x] Patient profile dental record, plan, and odontogram integration
- [x] Demo role-based clinical visibility
- [x] Dental record creation and editing verified in browser
- [x] Multiple-procedure treatment plan creation verified
- [x] Treatment plan cost totals and completion summaries verified
- [x] Patient profile dental/odontogram integration verified
- [x] Receptionist clinical-detail visibility verified
- [x] Lint and production build verification completed
- [x] Prescription directory and filtering
- [x] Draft, issued, and cancelled prescription workflow
- [x] Multiple medication prescription form
- [x] Prescription reference-number generation
- [x] Role-authorized prescription data operations
- [x] Prescription issue/cancellation confirmation dialogs
- [x] Print-friendly prescription layout
- [x] Patient profile prescription history integration
- [x] Dental record prescription linking
- [x] Browser-tested draft creation and validation
- [x] Browser-tested issue confirmation and cancellation
- [x] Browser-tested patient prescription history
- [x] Browser-tested receptionist medication access denial
- [x] Final lint and production build passed

## Next
- [x] Dentist directory with search and active/inactive filters
- [x] Dentist profile creation and editing
- [x] Dentist weekly work schedules and configurable breaks
- [x] Dentist activation/deactivation with appointment history preservation
- [x] Inactive dentists excluded from new appointment assignments
- [x] Dentist creation, profile/schedule updates, and deactivation verified in the development data layer
- [x] Dentist directory and add form verified in browser
- [x] Lint and production build passed after Dentist Management implementation

## Next
- [x] Payments dashboard with collection totals, outstanding balances, transaction counts, recent activity, and method breakdown
- [x] Payment entry with generated references, integer-cent validation, patient/treatment-plan allocation, partial and full payments
- [x] Lightweight invoice references and balance/status tracking for existing treatment plans
- [x] Search, date/method/status filters, sorting, transaction details, and patient-specific payment history
- [x] Completed, pending, failed, cancelled, and refunded status handling with completed-refund accounting
- [x] Admin-only refunds with required reason, staff member, date, preserved original payment, and audit history
- [x] Data-layer role checks for Admin, Receptionist, Dentist, Dental Assistant, and Patient payment access
- [x] Patient profile payment totals, outstanding balances, transaction history, and printable receipt generation
- [x] Payment date validation, overpayment prevention, and collision-safe yearly payment/invoice references
- [x] Browser-verified partial/full invoice payments, refund arithmetic, pending-to-failed transition, filters, patient profiles, receipts, and role restrictions
- [x] Responsive payment dashboard checked at 375px viewport width
- [x] `npm run lint` and `npm run build` passed after Payments implementation
- [x] Bundle-size investigation: production build emitted no chunk-size warning; the 423.91 kB Dashboard chunk contains the existing Recharts revenue chart, so it was retained to avoid changing that working dashboard feature

### Payments implementation notes
- The project has no standalone Billing/Invoice module. Payments creates a small invoice record from an existing treatment plan on first allocation; it does not modify treatment plans.
- Payment/refund development records persist in the existing localStorage data layer. The role selector is a local development simulation, not production authentication; a deployed application still requires server-side authorization.
- Browser verification used fictional records only and cleared the temporary payment, refund, and invoice records afterward.

## Dental Inventory Management
- [x] Inventory dashboard with item/quantity totals, low and out-of-stock counts, 30/60-day expiry warnings, expired batches, category counts, and recent movements
- [x] Item catalog with unique SKU validation, categories, units, thresholds, costs, supplier references, location, active/inactive status, search, filters, sorting, and pagination
- [x] Batch/lot tracking with purchase/expiry dates, supplier, batch quantities, and derived batch status
- [x] Receiving, returns, reason-required adjustments, damage/expiry recording, FEFO usage deductions, and append-only stock movement history
- [x] Dentist stock-usage requests linked to patients and treatment-plan procedures; no automatic treatment-plan deduction
- [x] Admin authorization and Admin/Dental Assistant fulfillment of requested usage; expired batches excluded from usage and authorization
- [x] Supplier registration/editing, status management, supplied-item view, and receiving transaction counts
- [x] Current stock, low-stock, expiry, movement, usage, valuation, and supplier transaction reports
- [x] Data-layer role enforcement for Admin, Receptionist, Dentist, Dental Assistant, and Patient; Receptionist availability-only projection and Patient denial
- [x] Fictional localStorage demo inventory, batch, supplier, opening receipt history, and request records
- [x] Browser-verified item creation/edit, multiple-batch receiving, FEFO deduction across batches, expiry warnings, expired-stock rejection, reasoned adjustment history, supplier registration, reports, dentist request/authorization/assistant fulfillment, and role restrictions
- [x] Responsive browser checks at 768px and 375px; no page-level horizontal overflow
- [x] Latest `npm run lint` passed cleanly and `npm run build` completed without errors or warnings

### Inventory implementation notes
- Inventory quantity is derived from persisted batch balances. Stock operations validate and append movement records rather than overwriting a single item quantity; usage is deducted from the earliest-expiring unexpired batches.
- Dentist requests remain non-deducting until Admin authorization and Dental Assistant/Admin fulfillment. Treatment-plan and patient links are optional and validated when supplied.
- The role selector and localStorage guards are development simulations only, not production security. Deployed role enforcement requires authenticated server-side authorization.
- Browser verification used fictional inventory only. The temporary verification item and supplier were deactivated after testing; stock movement/request history remains intact.

## Reports & Analytics
- [x] Role-scoped reports for Admin, Receptionist, Dentist, and Dental Assistant, with Patient access denied by the reports data layer
- [x] Dashboard summaries and responsive charts for financial, appointment, patient, dentist, and inventory activity
- [x] Finance reporting for revenue, net collections, dated refunds, payment methods/statuses, outstanding invoices, payment transactions, and patient payment summaries
- [x] Daily, weekly, monthly, and yearly financial trend grouping; date presets and validated custom ranges
- [x] Appointment status, dentist, service, weekday, appointment log, and reschedule activity reports with status/dentist/service filters
- [x] Patient registration trends, aggregate demographics, visit frequency, and upcoming appointment reports without displaying patient names
- [x] Dentist appointment/treatment-plan performance counts and clearly labelled planned treatment value
- [x] Inventory stock/valuation, low/out-of-stock, expiry, movement, usage, receiving, adjustment, damaged/expired, and supplier transaction reports
- [x] Searchable, sortable, paginated report tables; Excel workbook export and print-friendly PDF workflow
- [x] Dentist report data scoped to their assigned dentist and patients; assistant report projections exclude patient identifiers
- [x] Appointment reschedules now write an explicit history event for reporting
- [x] Browser-verified report dashboard, low-stock table, custom date validation, role-specific categories/data, and layouts at 375px, 768px, and 1280px with no horizontal overflow
- [x] Verified finance/refund arithmetic, daily/weekly/monthly/yearly grouping, inventory warnings, reschedule counts, role projections, and generated XLSX OpenXML structure with focused local checks
- [x] `npm run lint` passed without warnings and `npm run build` completed successfully without errors

### Reports implementation notes
- Reports use existing localStorage data and do not create or alter payments, treatment plans, inventory, or patient records. Gross revenue includes completed/refunded payment records; net collections subtract completed refunds by their refund dates. Outstanding invoice balances are current balances for invoices created within the selected period.
- Dentist performance is limited to the selected dentist and associated patient records. Patient tables use anonymous labels; patient names are not included in report data projections.
- Excel output is a minimal OpenXML workbook generated with `fflate`; print reports use the browser print dialog so users can print or save as PDF.
- The role selector and localStorage guards are development simulations only, not production security. Deployed role enforcement requires authenticated server-side authorization.
