import { emptySop, uid, type Sop, type Step, type StepKind } from "./schema";

type StepInput = {
  kind?: StepKind;
  title: string;
  who: string;
  subs: (string | [string, string, "tip" | "warning"])[];
  tools?: string;
  input?: string;
  output?: string;
  duration?: string;
  check?: string;
  ifWrong?: string;
  yes?: string;
  no?: string;
};

function build(
  base: Partial<Sop>,
  roles: [string, string][],
  steps: StepInput[],
): Sop {
  const s = { ...emptySop(), ...base };
  s.roles = roles.map(([name, duty]) => ({ id: uid(), name, duty }));
  const byName = (n: string) => s.roles.find((r) => r.name === n)?.id ?? "";
  s.steps = steps.map<Step>((st) => ({
    id: uid(),
    title: st.title,
    kind: st.kind ?? "action",
    roleId: byName(st.who),
    subSteps: st.subs.map((x) =>
      typeof x === "string"
        ? { id: uid(), text: x, note: "", noteKind: "tip" as const }
        : { id: uid(), text: x[0], note: x[1], noteKind: x[2] },
    ),
    tools: st.tools ?? "",
    input: st.input ?? "",
    output: st.output ?? "",
    duration: st.duration ?? "",
    qualityCheck: st.check ?? "",
    ifWrong: st.ifWrong ?? "",
    yes: st.yes ?? "",
    no: st.no ?? "",
  }));
  return s;
}

const today = new Date();
const iso = (d: Date) => d.toISOString().slice(0, 10);
const nextYear = new Date(today);
nextYear.setFullYear(today.getFullYear() + 1);

export type Example = { id: string; name: string; make: () => Sop };

export const examples: Example[] = [
  {
    id: "invoice",
    name: "Purchase invoice processing (Finance)",
    make: () =>
      build(
        {
          meta: {
            ...emptySop().meta,
            title: "Purchase Invoice Processing",
            orgName: "Sharma Traders Pvt Ltd",
            department: "Accounts & Finance",
            docNo: "SOP-FIN-001",
            version: "1.0",
            owner: "Finance Manager",
            preparedBy: "Accounts Executive",
            effectiveDate: iso(today),
            reviewDate: iso(nextYear),
          },
          purpose:
            "To make sure every supplier invoice is checked, recorded and paid correctly and on time, with no duplicate or unauthorised payments.",
          scopeIn: [
            "All supplier invoices for goods and services",
            "Invoices received by email, post or supplier portal",
          ],
          scopeOut: ["Petty cash expenses", "Employee expense claims"],
          trigger: "A supplier invoice is received.",
          outcome: "The invoice is booked in the accounts and scheduled for payment.",
          frequency: "Daily, on every invoice",
          definitions: [
            { term: "PO", meaning: "Purchase Order — our written order to the supplier" },
            { term: "GRN", meaning: "Goods Receipt Note — proof that goods were received" },
            { term: "3-way match", meaning: "Invoice, PO and GRN agree with each other" },
          ],
          prereq: {
            systems: ["Tally Prime", "Company email", "Bank portal"],
            documents: ["Approved purchase order", "Goods receipt note (GRN)"],
            access: ["Tally voucher entry rights", "Bank portal – view only"],
            materials: ["Scanner", "‘Verified’ stamp"],
          },
          controls: {
            risks: [
              { risk: "Duplicate payment of the same invoice", mitigation: "Search the invoice number in the register before booking" },
              { risk: "Payment to a wrong bank account", mitigation: "Match bank details with the vendor master; call vendor on any change" },
              { risk: "GST input credit lost due to wrong GSTIN", mitigation: "Validate supplier GSTIN on the GST portal before booking" },
            ],
            kpis: [
              { name: "Invoices booked within 3 working days", target: "98%" },
              { name: "Duplicate or wrong payments", target: "Zero" },
            ],
            records: [
              { name: "Verified invoice with PO and GRN", location: "Shared drive / Purchases / FY", retention: "8 years" },
            ],
            escalation: "Finance Manager, extension 214, finance@company.com",
            related: ["SOP-FIN-004 Vendor payments", "Vendor onboarding checklist"],
          },
          revisions: [{ version: "1.0", date: iso(today), change: "First issue", by: "Accounts Executive" }],
          approvals: [
            { role: "Prepared by", name: "Accounts Executive" },
            { role: "Reviewed by", name: "Finance Manager" },
            { role: "Approved by", name: "Director" },
          ],
        },
        [
          ["Accounts Executive", "Enters and matches invoices"],
          ["Purchase Team", "Confirms goods and services were ordered and received"],
          ["Finance Manager", "Approves payments"],
        ],
        [
          {
            title: "Receive and log the invoice",
            who: "Accounts Executive",
            subs: [
              "Open the shared accounts mailbox and find the new invoice email",
              "Save the PDF in the ‘Invoices to process’ folder as SupplierName_InvoiceNo_Date.pdf",
              "Add a line in the Invoice Register: date received, supplier, invoice number, amount",
              ["Print and stamp posted-by-post invoices with the date received", "Invoices without a received stamp cannot be paid", "warning"],
            ],
            tools: "Email, shared drive, Invoice Register",
            input: "Supplier invoice (email or paper)",
            output: "Invoice logged in the register",
            duration: "5 minutes",
            check: "Register shows one new line per invoice",
          },
          {
            kind: "decision",
            title: "Is this invoice already in the register?",
            who: "Accounts Executive",
            subs: [
              "Press Ctrl+F in the register and search the invoice number",
              "Also search the supplier name and amount in case the number was typed differently",
            ],
            yes: "Mark as DUPLICATE, inform the supplier, and stop.",
            no: "Continue to the next step.",
          },
          {
            title: "Validate supplier and GST details",
            who: "Accounts Executive",
            subs: [
              "Open the vendor master and confirm the supplier exists and is active",
              "Copy the GSTIN from the invoice and check it on the GST portal (Search Taxpayer)",
              "Confirm the GST rate and tax type (CGST+SGST or IGST) are correct for the place of supply",
              ["Check that bank details on the invoice match the vendor master", "If they differ, do NOT pay – call the vendor on the known number first", "warning"],
            ],
            tools: "Tally vendor master, GST portal",
            input: "Invoice, vendor master",
            output: "Supplier and GST validated",
            duration: "10 minutes",
            check: "GSTIN status is ‘Active’",
            ifWrong: "Return the invoice to the supplier with a request for a corrected copy.",
          },
          {
            title: "Match invoice with PO and GRN (3-way match)",
            who: "Accounts Executive",
            subs: [
              "Find the PO number printed on the invoice and open the PO",
              "Open the matching GRN and compare quantities received with quantities billed",
              "Compare rates and total value with the PO",
              "Note any difference above ₹100 or 1% in the register remarks",
            ],
            input: "Invoice, PO, GRN",
            output: "Matched invoice, or a list of differences",
            duration: "10 minutes",
            check: "Quantity, rate and total all agree",
          },
          {
            kind: "handoff",
            title: "Send differences to the Purchase Team",
            who: "Accounts Executive",
            subs: [
              "Email the Purchase Team with the invoice, PO, GRN and a one-line description of the difference",
              "Set a reminder to follow up after 2 working days",
            ],
            output: "Purchase Team confirmation or corrected document",
            duration: "5 minutes",
            ifWrong: "If no reply in 2 days, escalate to the Finance Manager.",
          },
          {
            title: "Book the invoice in Tally",
            who: "Accounts Executive",
            subs: [
              "Open Tally → Vouchers → F9 Purchase",
              "Enter supplier invoice number, date and supplier ledger",
              "Select the purchase ledger and enter taxable value",
              "Select the GST ledgers and confirm amounts match the invoice",
              "Add the PO number in the narration and save",
              ["Attach the invoice PDF to the voucher using the document path field", "Auditors will ask for the supporting document", "tip"],
            ],
            tools: "Tally Prime",
            output: "Purchase voucher posted",
            duration: "10 minutes",
            check: "Tally voucher total equals invoice total",
          },
          {
            kind: "check",
            title: "Approve payment",
            who: "Finance Manager",
            subs: [
              "Open the weekly payment list and review each invoice against the verified copy",
              "Check the due date and available bank balance",
              "Sign the payment list and return it to the Accounts Executive",
            ],
            output: "Signed payment list",
            duration: "15 minutes",
            check: "Every invoice on the list has a ‘Verified’ stamp",
          },
          {
            title: "Pay and record the payment",
            who: "Accounts Executive",
            subs: [
              "Upload the approved payment batch in the bank portal",
              "After the Finance Manager’s release, download the bank confirmation",
              "Pass a payment voucher in Tally against the invoice",
              "Move the invoice file to ‘Paid’ and update the register status",
            ],
            tools: "Bank portal, Tally Prime",
            output: "Payment voucher and bank confirmation filed",
            duration: "20 minutes",
            check: "Supplier ledger balance for this invoice is zero",
          },
        ],
      ),
  },
  {
    id: "onboarding",
    name: "New employee onboarding (HR)",
    make: () =>
      build(
        {
          meta: {
            ...emptySop().meta,
            title: "New Employee Onboarding",
            orgName: "Your Company Name",
            department: "Human Resources",
            docNo: "SOP-HR-002",
            owner: "HR Manager",
            preparedBy: "HR Executive",
            effectiveDate: iso(today),
            reviewDate: iso(nextYear),
          },
          purpose: "To give every new joiner a smooth first week: documents complete, tools ready and a clear picture of their role.",
          scopeIn: ["All full-time and part-time employees", "Interns"],
          scopeOut: ["Contract labour and consultants"],
          trigger: "A candidate accepts the offer letter.",
          outcome: "The employee has completed day 1–5 onboarding and has been confirmed in the HR system.",
          frequency: "On every new joiner",
          prereq: {
            systems: ["HR software", "Company email admin console"],
            documents: ["Signed offer letter", "Candidate ID and education documents"],
            access: ["HR software admin", "IT service desk"],
            materials: ["Laptop", "ID card", "Welcome kit"],
          },
          controls: {
            risks: [{ risk: "Joiner starts without a laptop or email access", mitigation: "Raise the IT request at least 5 working days before joining" }],
            kpis: [{ name: "Joiners with all tools ready on day 1", target: "100%" }],
            records: [{ name: "Joining file", location: "HR cabinet / digital folder", retention: "Employment period + 7 years" }],
            escalation: "HR Manager",
            related: [],
          },
          revisions: [{ version: "1.0", date: iso(today), change: "First issue", by: "HR Executive" }],
        },
        [
          ["HR Executive", "Runs onboarding and documents"],
          ["IT Support", "Sets up equipment and accounts"],
          ["Reporting Manager", "Introduces the team and sets first-week tasks"],
        ],
        [
          {
            title: "Collect joining documents",
            who: "HR Executive",
            subs: [
              "Email the joining checklist to the candidate at least 7 days before joining",
              "Receive scans of ID, address proof, education certificates and previous employer relieving letter",
              "Check each document against the checklist and note anything missing",
            ],
            output: "Complete document set",
            duration: "1 hour (spread over a week)",
            check: "Checklist has every item ticked",
          },
          {
            kind: "handoff",
            title: "Request equipment and accounts",
            who: "HR Executive",
            subs: [
              "Raise an IT service request with the joining date, name, role and manager",
              "Ask for laptop, email ID, and access to the tools listed for the role",
            ],
            output: "IT ticket number",
            duration: "10 minutes",
            ifWrong: "If IT cannot meet the date, tell the manager and plan a loaner device.",
          },
          {
            title: "Prepare the workstation and welcome kit",
            who: "IT Support",
            subs: [
              "Install the standard software image on the laptop",
              "Create the email account and add the employee to the team groups",
              "Test log-in and print one test page",
            ],
            output: "Ready laptop and working logins",
            duration: "2 hours",
            check: "Employee log-in works on a fresh start",
          },
          {
            title: "Welcome the joiner on day 1",
            who: "HR Executive",
            subs: [
              "Meet the employee at reception and issue the ID card",
              "Walk through office layout, safety exits and attendance process",
              "Get the employee to sign the policy acknowledgement form",
              "Hand over the employee to the reporting manager",
            ],
            output: "Signed acknowledgement; employee with manager",
            duration: "1 hour",
          },
          {
            title: "Set the first-week plan",
            who: "Reporting Manager",
            subs: [
              "Introduce the team",
              "Share the 5-day plan with training, meetings and first tasks",
              "Agree what a good first month looks like",
            ],
            output: "Written first-week plan",
            duration: "45 minutes",
          },
          {
            kind: "check",
            title: "Check-in at the end of week 1",
            who: "HR Executive",
            subs: [
              "Meet the employee for 20 minutes",
              "Ask what went well, what was unclear, and what is missing",
              "Record answers in the onboarding feedback form",
            ],
            output: "Feedback form",
            duration: "20 minutes",
          },
        ],
      ),
  },
  {
    id: "complaint",
    name: "Customer complaint handling (Service)",
    make: () =>
      build(
        {
          meta: {
            ...emptySop().meta,
            title: "Customer Complaint Handling",
            orgName: "Your Company Name",
            department: "Customer Service",
            docNo: "SOP-CS-003",
            owner: "Customer Service Head",
            preparedBy: "Service Executive",
            effectiveDate: iso(today),
            reviewDate: iso(nextYear),
          },
          purpose: "To resolve every customer complaint fairly, quickly and with a clear record, so customers stay with us.",
          scopeIn: ["Complaints by phone, email, WhatsApp or in person"],
          scopeOut: ["Legal notices (send to Management immediately)"],
          trigger: "A customer tells us they are unhappy with a product or service.",
          outcome: "The complaint is resolved, the customer is informed, and the case is closed in the log.",
          frequency: "On every complaint",
          prereq: {
            systems: ["Complaint log (spreadsheet or CRM)"],
            documents: ["Order or invoice number"],
            access: [],
            materials: [],
          },
          controls: {
            risks: [{ risk: "Complaint is forgotten and customer escalates", mitigation: "Every complaint gets a ticket number and a due date" }],
            kpis: [{ name: "Complaints resolved within 3 working days", target: "90%" }],
            records: [{ name: "Complaint log entry", location: "Complaint log", retention: "3 years" }],
            escalation: "Customer Service Head",
            related: [],
          },
          revisions: [{ version: "1.0", date: iso(today), change: "First issue", by: "Service Executive" }],
        },
        [
          ["Service Executive", "First contact and day-to-day resolution"],
          ["Customer Service Head", "Handles escalations and approves refunds"],
        ],
        [
          {
            title: "Listen and record the complaint",
            who: "Service Executive",
            subs: [
              "Let the customer finish without interrupting",
              "Note name, contact, order number and what went wrong in the complaint log",
              "Give the customer a ticket number and tell them when they will hear back",
              ["Apologise for the inconvenience before discussing causes", "Customers calm down faster when they feel heard", "tip"],
            ],
            output: "Logged complaint with ticket number",
            duration: "10 minutes",
          },
          {
            kind: "decision",
            title: "Can it be fixed immediately?",
            who: "Service Executive",
            subs: ["Check whether it is a known issue with a standard solution"],
            yes: "Fix it now and go to ‘Confirm with the customer’.",
            no: "Continue to ‘Investigate the cause’.",
          },
          {
            title: "Investigate the cause",
            who: "Service Executive",
            subs: [
              "Check order history, delivery records and any related earlier complaints",
              "Speak to the team member or department involved",
              "Write the root cause in one sentence in the log",
            ],
            output: "Root cause noted",
            duration: "1 day",
          },
          {
            kind: "check",
            title: "Approve the remedy",
            who: "Customer Service Head",
            subs: [
              "Review the proposed remedy (replacement, refund, credit note or apology)",
              "Approve or change it and note the decision in the log",
            ],
            output: "Approved remedy",
            duration: "30 minutes",
            ifWrong: "If the value is above the approval limit, send to Management.",
          },
          {
            title: "Confirm with the customer",
            who: "Service Executive",
            subs: [
              "Call or message the customer with the solution",
              "Ask if they are satisfied",
              "Record the customer’s response",
            ],
            output: "Customer confirmation",
            duration: "15 minutes",
          },
          {
            title: "Close the case and learn from it",
            who: "Service Executive",
            subs: [
              "Mark the ticket Closed with the date",
              "Tag the complaint category so monthly trends can be reviewed",
            ],
            output: "Closed ticket",
            duration: "5 minutes",
          },
        ],
      ),
  },
];
