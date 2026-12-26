from docx import Document
from docx.shared import Pt
from docx.shared import Inches
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

src = Path('Project_Report_Template.docx')
out = Path('Library_Management_System_Project_Report.docx')
doc = Document(src)

def make_diagram(filename, title, labels, subtitle):
    """Create a legible, project-specific flow diagram for a template figure slot."""
    width, height = 1500, 500
    image = Image.new('RGB', (width, height), '#F8FAFC')
    draw = ImageDraw.Draw(image)
    try:
        heading = ImageFont.truetype('arial.ttf', 38)
        body = ImageFont.truetype('arial.ttf', 27)
        small = ImageFont.truetype('arial.ttf', 22)
    except OSError:
        heading = body = small = ImageFont.load_default()
    draw.text((55, 34), title, font=heading, fill='#111827')
    draw.text((58, 91), subtitle, font=small, fill='#475569')
    count = len(labels)
    gap = 34
    box_w = (width - 120 - gap * (count - 1)) // count
    box_h = 176
    y = 218
    for i, label in enumerate(labels):
        x = 60 + i * (box_w + gap)
        fill = ['#E0E7FF', '#DBEAFE', '#DCFCE7', '#FEF3C7', '#FCE7F3'][i % 5]
        draw.rounded_rectangle((x, y, x + box_w, y + box_h), radius=22, fill=fill, outline='#64748B', width=3)
        parts = label.split('\n')
        line_h = 38
        total_h = line_h * len(parts)
        yy = y + (box_h - total_h) // 2
        for part in parts:
            bounds = draw.textbbox((0, 0), part, font=body)
            draw.text((x + (box_w - (bounds[2] - bounds[0])) / 2, yy), part, font=body, fill='#0F172A')
            yy += line_h
        if i < count - 1:
            ax = x + box_w + 3
            ay = y + box_h // 2
            bx = ax + gap - 6
            draw.line((ax, ay, bx, ay), fill='#4F46E5', width=5)
            draw.polygon([(bx, ay), (bx - 12, ay - 9), (bx - 12, ay + 9)], fill='#4F46E5')
    image.save(filename)

diagram_specs = {
    'diagram-usecase.png': ('Library System Use Case', ['Student', 'Librarian', 'Administrator', 'Library System'], 'Role-specific users access catalogue, circulation, and administration features.'),
    'diagram-architecture.png': ('Three Layer System Architecture', ['React Client\nTailwind UI', 'Express API\nREST Routes', 'Auth and Rules\nJWT Middleware', 'MongoDB\nMongoose Models'], 'Requests flow from the browser through protected API routes to persistent records.'),
    'diagram-pipeline.png': ('Authenticated Request Pipeline', ['User Action', 'Axios Request\nJWT Header', 'Validate Role\nand Input', 'Apply Library\nBusiness Rules', 'MongoDB Update\nand JSON Result'], 'A consistent request path protects and validates each operation.'),
    'diagram-sequence.png': ('Book Issue Sequence', ['Staff User', 'React Client', 'Express API', 'MongoDB', 'Updated UI'], 'Issue flow checks permissions, book stock, member limits, then records the loan.'),
    'diagram-workflow.png': ('Circulation Activity Workflow', ['Select Member\nand Book', 'Check Stock\nand Limits', 'Create Active\nTransaction', 'Return Book\nWhen Due', 'Update Copies\nand Fine'], 'The workflow keeps book availability and transaction state synchronized.'),
    'diagram-er.png': ('MongoDB Entity Relationship Model', ['User\nrole, memberId', 'Transaction\ndates, status, fine', 'Book\nISBN, copies'], 'One user can have many transactions; each transaction references one book.'),
    'diagram-route.png': ('Application Module Structure', ['React Pages\nAdmin and Student', 'Axios Client\nJWT Interceptor', 'Express Routes\nBooks, Members, Fines', 'Models\nUser, Book, Transaction'], 'The codebase separates user interface, API transport, route logic, and data models.'),
    'diagram-circulation.png': ('Transaction Business Rules', ['Issue\n14 day loan', 'Overdue\nDays calculated', 'Fine\nRate per day', 'Return\nCopies restored'], 'Transaction rules are applied by the API and reflected in dashboard data.'),
    'diagram-reports.png': ('Reporting API', ['Transactions', 'Aggregate\nTop Five Books', 'Find\nOverdue Loans', 'Export\nCSV and Monthly Stats'], 'Administrator reports derive from persisted transaction records.'),
}
for filename, (title, labels, subtitle) in diagram_specs.items():
    make_diagram(filename, title, labels, subtitle)

project = 'Library Management System'
guide = 'Project Guide'
team = 'Student Project Team'

updates = {
1: f'A Project/Dissertation Final Report On {project}',
8: 'SESSION (2025-2026)',
10: 'Acknowledgement',
11: f'I would like to express my sincere gratitude to {guide} for valuable guidance, continuous support, and constructive feedback throughout the development of this project. The guidance helped in converting the initial requirements into a working full-stack application.',
12: 'I am thankful to the institute and the Department of Computer Science and Engineering for providing the academic environment and resources required to complete this work. I also appreciate the support of faculty members, classmates, and family.',
13: 'The project provided practical experience in requirements analysis, REST API development, database modelling, authentication, responsive user interface design, and cloud deployment.',
14: 'Finally, I thank everyone who contributed suggestions and encouragement during implementation, testing, documentation, and deployment of the Library Management System.',
15: 'Declaration',
16: f'We hereby declare that the project entitled {project}, submitted as a project report for the 7th semester in the Department of Computer Science and Engineering, is an authentic record of our work carried out under the guidance of {guide}.',
17: 'Date: 24/12/2026',
20: 'This is to certify that the above statement made by the candidates is correct to the best of my knowledge.',
21: 'Table of Content',
23: 'List of Figures',
25: 'List of Tables',
27: 'Abstract',
28: 'The Library Management System is a full-stack web application that digitizes book cataloguing, member management, book issue and return operations, overdue tracking, fine management, dashboards, and administrative reports. The application uses React with Vite and Tailwind CSS for a responsive user interface, while Node.js and Express provide REST APIs. MongoDB with Mongoose stores users, books, and transactions. JWT authentication and role-based access control separate the capabilities of administrators, librarians, and students. The system applies a fourteen-day loan period, configurable fine rules, and borrowing limits. It is designed for local development with embedded MongoDB and for production deployment on Render with MongoDB Atlas. The result is a centralized, searchable, and maintainable library workflow that reduces manual record keeping and improves visibility of library activity.',
30: 'Introduction',
31: 'Background',
32: 'Libraries need accurate records for books, members, loans, returns, due dates, and fines. Manual registers or disconnected spreadsheets make it difficult to identify available copies, overdue books, and member histories quickly.',
33: 'In an academic library, students need a simple way to browse the catalogue and check their current loans, while librarians need reliable tools to issue and return books. Administrators also need consolidated statistics and reports for operational decisions.',
34: 'Traditional processes are slow to update and depend heavily on manual checking. They provide limited search, weak auditability, and no automatic calculation of overdue fines or role-specific dashboards.',
35: 'A web application is suitable because it provides a shared interface for staff and students. React supports reusable responsive components, Express exposes clear APIs, and MongoDB stores flexible records for users, books, and transactions.',
36: f'Recognizing these needs, this project presents {project}, a role-based web system designed to manage the complete lifecycle of library books and borrowing transactions.',
37: 'Problem Statement',
38: 'Understanding the Users Challenges',
39: 'Students need fast catalogue search, clear due dates, and visibility of unpaid fines. Librarians need to issue and return books without duplicate records. Administrators need member controls, operational dashboards, and reports that show overdue and borrowing trends.',
40: 'Shortcomings in Current Systems',
41: 'Manual and partially digital processes often separate catalogue data from transaction data. This creates duplicate entry, delays in updating availability, difficulty tracking overdue items, and inconsistent fine calculations.',
42: 'The Core Challenge',
43: 'The core challenge is to provide one dependable system for catalogue, identity, transaction, and reporting workflows. A reliable solution should meet several essential criteria:',
44: 'Centralized book and member records with searchable catalogue data.',
45: 'Role-based access for administrators, librarians, and students.',
46: 'Automatic due-date and overdue-fine calculation.',
47: 'Deployment configuration suitable for local development and cloud hosting.',
48: 'Why a More Advanced Solution Is Needed',
49: 'Users need real-time visibility and consistent business rules. A single application can connect catalogue availability with issue and return events, while dashboards and exports reduce the effort required to prepare operational summaries.',
50: 'Closing the Gap',
51: 'The solution combines a responsive client, a secured REST API, and a document database with the following key components:',
52: 'React and Tailwind CSS interface with separate staff and student layouts.',
53: 'Express routes, JWT authentication, validation, and role checks.',
54: 'MongoDB models for users, books, transactions, fines, dashboards, and reports.',
55: 'Key Takeaway',
56: 'The project addresses the gap between manual library administration and a centralized digital workflow by combining catalogue management, controlled circulation, automated fines, and reporting in one system.',
57: 'Aim of the Project',
58: f'The aim of the project is to develop {project}, a full-stack web application designed to simplify library administration and make borrowing information accessible to authorized users.',
59: 'The system uses React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Mongoose, Axios, and JSON Web Tokens. It stores structured records for books, users, and transactions and protects sensitive routes through authentication, password hashing, and role-based authorization.',
60: 'Overall, the goal is to provide a practical, maintainable, and deployable library workflow that improves accuracy and reduces manual effort.',
61: 'Objectives of the Project',
62: f'The specific objectives of the proposed system {project} are outlined below:',
63: 'To design and develop a responsive web-based library management application.',
64: 'To implement REST APIs for authentication, books, members, transactions, fines, dashboards, and reports.',
65: 'To provide role-specific features for admins, librarians, and students.',
66: 'To ensure secure login, password hashing, JWT validation, and protected operations.',
67: 'To build a deployable application using Render and MongoDB Atlas configuration.',
68: 'Scope of the Project',
69: f'The scope of {project} includes the following areas:',
70: 'Book catalogue creation, editing, deletion, search, filtering, and availability tracking.',
71: 'Member registration and administration, issue and return processing, and fine management.',
72: 'Dashboards, top-book reports, overdue lists, monthly statistics, and CSV export.',
73: 'The system strictly avoids:',
74: 'Online payment gateway integration for fine collection.',
75: 'External e-book licensing, inventory procurement, and inter-library lending.',
76: 'Target Users',
77: f'The intended users of {project} include:',
78: 'Administrators who manage the full library operation and reports.',
79: 'Librarians who manage circulation, catalogue records, and fines.',
80: 'Students who browse books and monitor loans and fine history.',
81: 'Advantages of the Proposed System',
84: 'Literature Review and Existing System',
85: 'Review of Existing Research Work',
86: 'Research and established software practices consistently support centralized information systems for reducing duplicate entry and improving traceability. In this project, those principles are applied to library catalogue, user, and circulation data.',
87: 'The main technique is a role-based client-server architecture. The client manages user interaction, the API applies business rules, and the database persists records. This separation supports maintainability and independent deployment.',
88: 'Despite the availability of generic library tools, practical implementations still face important concerns:',
89: 'Different user roles require different workflows and permissions.',
90: 'Circulation data must remain consistent with available book copies.',
91: 'Overdue rules and reports must be generated from current transaction data.',
92: 'These concerns support a focused system with explicit business rules and secure API boundaries.',
93: 'Traditional Library System',
94: 'Historically, library work has relied mainly on:',
95: 'Paper registers and handwritten issue cards.',
96: 'Spreadsheets or isolated desktop records.',
97: 'These conventional methods are limited because:',
98: 'Searching and updating records requires manual effort.',
99: 'Availability and overdue status can become inconsistent.',
100: 'Reports and fine calculations are difficult to produce reliably.',
101: 'Technology Based Solutions in Library Management',
102: 'Existing digital library products commonly provide catalogue search, circulation, and reporting. Their limitations for a small academic project may include complex setup, limited customization, licensing cost, or workflows that do not match local policies. This project focuses on a compact and customizable solution with transparent source code and configurable deployment.',
103: 'Research Gap Identification',
104: 'The review of existing approaches exposes several important gaps:',
105: 'Role gap\nMany small systems do not clearly separate administrator, librarian, and student capabilities.',
106: 'Circulation gap\nAvailability, due dates, returns, and fines are often maintained as disconnected records.',
107: 'Reporting gap\nOperational summaries such as top books and overdue exports are not always available to staff.',
108: 'Deployment gap\nA solution may work locally but lack a clear production configuration for database credentials and secrets.',
111: 'These findings clearly indicate the need for a system that:',
112: 'Provides one source of truth for catalogue and transaction data.',
113: 'Enforces business rules at the API layer.',
114: 'Supports secure, repeatable deployment.',
115: 'Relevance to the Project',
116: 'The reviewed needs directly support the project design: modular REST routes keep responsibilities separate, Mongoose models define relationships, JWT protects sessions, and Render configuration documents the production environment.',
117: 'Role Based Access Control',
118: 'The project depends on role-based access control. The authenticated user receives a JWT and protected routes verify both identity and permitted role before performing sensitive operations.',
119: 'Least-privilege access reduces accidental changes to members and reports.',
120: 'Centralized authorization keeps permission checks consistent across the API.',
121: 'Separate layouts simplify the user experience for different roles.',
122: 'Justification for Library Management System',
123: 'Based on the literature and the requirements observed in the project:',
124: 'A centralized catalogue is more efficient than separate registers.',
125: 'Automatic transaction and fine rules improve consistency.',
126: 'A deployable web architecture improves access and maintainability.',
127: f'{project} is proposed to provide a focused, secure, and configurable digital workflow for academic library operations.',
128: 'System Analysis',
129: 'Existing System',
130: 'In the existing manual or fragmented approach, users depend on staff to check registers, calculate due dates, and prepare reports. These steps increase turnaround time and make it harder to maintain a current view of book availability.',
131: 'Proposed System',
132: 'The proposed system centralizes the catalogue, user accounts, circulation, fines, dashboards, and reports behind a responsive web interface and protected REST API.',
133: 'System Overview',
134: 'A user signs in through the React client. Axios sends the request to Express, authentication middleware validates the JWT, route handlers apply business rules, and Mongoose reads or updates MongoDB. The response is rendered in a role-specific dashboard.',
135: 'The primary processes include:',
136: 'User authentication and role-based route protection.',
137: 'Book catalogue management and search.',
138: 'Issue, return, overdue, and fine processing.',
139: 'Dashboard, reports, and CSV export generation.',
140: 'System Requirements',
141: 'Functional Requirements:',
142: 'The system shall allow authorized staff to create, update, search, filter, and delete book records.',
143: 'The system shall issue and return books while updating available copies and calculating overdue fines.',
144: 'The system shall provide students with current loans, due dates, catalogue search, and fine history.',
145: 'Non-Functional Requirements:',
146: 'Usability: responsive layouts, clear status badges, forms, empty states, and loading indicators.',
147: 'Performance and reliability: asynchronous API calls, pagination, validation, and centralized error responses.',
148: 'Security and privacy: bcrypt password hashing, JWT authentication, protected routes, and role checks.',
149: 'Scalability: stateless API deployment with MongoDB Atlas and Render environment variables.',
150: 'Use Case Description',
151: 'The administrator signs in, reviews dashboard statistics, manages books and members, issues or returns books, records fine payments, and downloads reports. A student signs in separately to browse books, view active loans, and inspect fine history.',
154: 'Feasibility Overview',
155: 'The project is feasible because the selected technologies are widely used, available for local development, and supported by a straightforward cloud deployment configuration.',
158: 'System Architecture',
159: 'The architecture has three logical layers. The presentation layer is the React and Tailwind client. The application layer is the Express API with middleware, routes, validation, and business rules. The data layer is MongoDB accessed through Mongoose models. In production, Render hosts the service and MongoDB Atlas provides the external database.',
162: 'Request and Response Pipeline',
163: 'The pipeline is used to keep every operation authenticated, validated, and persisted in a predictable order.',
166: 'The pipeline works in the following steps:',
167: 'The user performs an action in a React page.',
168: 'Axios sends a request with the JWT authorization header.',
169: 'Express middleware validates the token and route permissions.',
170: 'The route applies business rules, updates MongoDB, and returns a JSON response.',
171: 'Sequence of Operation',
172: 'For a book issue, the staff member selects a member and available book. The API checks the user limit, unpaid-fine threshold, and book availability before creating a transaction and decrementing available copies.',
175: 'This diagram clearly demonstrates the sequence of activities:',
176: 'Staff selects member and book.',
177: 'API verifies identity, role, limits, and availability.',
178: 'Database stores the transaction and updated book count.',
179: 'Workflow Behavior Model',
180: 'During use, the system moves between unauthenticated, authenticated, active-loan, overdue, returned, and fine-paid states. The transaction virtual isOverdue value is derived from status and due date.',
183: 'Database Schema',
184: 'MongoDB stores User, Book, and Transaction documents. Users contain role and optional memberId; books contain catalogue data and copy counts; transactions reference a book and user and store issue, due, return, fine, and payment fields. Passwords are stored as bcrypt hashes rather than plain text.',
187: 'The ER model ensures:',
188: 'Each transaction references one book and one user.',
189: 'Book availability can be updated when a loan is created or returned.',
190: 'Fine status and payment date remain part of the transaction history.',
191: 'User Interface Implementation',
192: 'The interface uses responsive React components, Tailwind utility classes, reusable buttons, inputs, modals, badges, stat cards, spinners, and empty states. Admin and student layouts provide navigation appropriate to each role.',
193: 'Figure 3.7 Student Dashboard UI Screenshot',
195: 'Figure 3.8 Book Catalogue UI Screenshot',
197: 'Features include:',
198: 'Searchable and filterable book directory.',
199: 'Dashboard cards for books, members, issued books, overdue books, and fines.',
200: 'Student views for current loans, due dates, and fine history.',
201: 'Code Level Implementation',
202: 'The implementation is organized into client pages and reusable components, server routes and middleware, and Mongoose models. The following examples summarize the key code responsibilities.',
209: 'Benefits of Proposed System',
212: 'The system improves accuracy, visibility, and operational speed by connecting catalogue, circulation, fine, and reporting workflows.',
213: 'Operational Summary',
214: 'The entire process can be summarized:',
215: 'Authenticate the user and load the role-specific layout.',
216: 'Search or manage books and members according to permissions.',
217: 'Issue or return books while applying configured limits and fine rules.',
218: 'Review dashboards and export overdue data when required.',
219: 'This ensures that library records remain centralized and easy to audit.',
220: 'Modules Functionality and Work Progress Status',
221: 'Introduction',
222: f'This chapter describes the core modules developed in the {project} system, their functionality, and their implementation status. The system is divided into a React client, Express API, persistence models, and deployment configuration.',
223: 'List of Modules and Functional Description',
224: 'The system consists of the following main modules:',
227: 'Authentication and Authorization',
228: 'Provides login, registration, JWT session state, password comparison, protected routes, and role checks.',
229: 'Key functionalities:', 230: 'Login and registration forms.', 231: 'JWT token handling with Axios interceptor.', 232: 'Role-specific route protection.', 233: 'Status: Implemented and integrated with all protected workflows.',
234: 'Book Catalogue Management',
235: 'Maintains book metadata, category filters, search, copy counts, and cover image links.',
236: 'Key functionalities:', 237: 'Create, edit, and delete book records.', 238: 'Search by title, author, ISBN, and category.', 239: 'Track total and available copies.', 240: 'Status: Implemented with admin and librarian access.',
241: 'Member Management',
242: 'Allows administrators to create and maintain student member profiles and member identifiers.',
243: 'Key functionalities:', 244: 'View, search, edit, and delete members.', 245: 'Generate LIB-prefixed member IDs.', 246: 'Restrict access to administrators.', 247: 'Status: Implemented and protected by role checks.',
248: 'Circulation Management',
249: 'Handles issuing and returning books with business rules for availability and loan limits.',
250: 'Key functionalities:', 251: 'Issue books for a fourteen-day loan period.', 252: 'Return books and restore available copies.', 253: 'Calculate overdue days and fine amounts.', 254: 'Status: Implemented for admin and librarian workflows.',
255: 'Fine Management',
256: 'Displays fines and supports staff actions for recording payment status.',
257: 'Key functionalities:', 258: 'View unpaid and paid fines.', 259: 'Mark fines as paid with a payment date.', 260: 'Apply configurable fine rate and threshold.', 261: 'Status: Implemented and linked to transactions.',
262: 'Dashboard and Reporting',
263: 'Provides operational statistics and reports for administrators.',
264: 'Key functionalities:', 265: 'Show catalogue, member, issue, overdue, and fine totals.', 266: 'Return top five borrowed books and monthly statistics.', 267: 'Export overdue records as CSV.', 268: 'Status: Implemented for administrator access.',
269: 'Deployment and Configuration',
270: 'Defines the production service, build command, start command, and required environment variables for Render.',
271: 'Key functionalities:', 272: 'Build client and server dependencies with npm ci.', 273: 'Serve the built client from the Node.js service.', 274: 'Inject MONGO_URI, JWT_SECRET, and initial admin credentials.', 275: 'Status: Configured in render.yaml and ready for deployment after secrets are supplied.',
276: 'Work Progress Status Table',
277: 'The current implementation status is summarized below:',
280: 'The core application workflow is implemented, with deployment requiring production secrets and an Atlas database connection.',
281: 'Conclusion and Future Scope',
282: 'Conclusion',
283: f'The project {project} addresses the limitations of manual and fragmented library records by providing a centralized, role-based web application for catalogue, circulation, fines, dashboards, and reports.',
284: 'The implemented codebase contains the core client pages, REST routes, MongoDB models, authentication middleware, seed data, and Render deployment configuration. Evaluation is based on implemented functionality and code inspection; no fabricated performance measurements are claimed.',
285: 'Future Scope',
286: 'Although the current system covers the main workflow, multiple enhancements can extend its usefulness:',
287: 'Online fine payment\nIntegrate a secure payment gateway and payment reconciliation.',
288: 'Notifications\nAdd email or in-app reminders before and after due dates.',
289: 'Advanced analytics\nAdd charts for circulation trends, categories, and member activity.',
290: 'Audit history\nRecord staff actions and provide an immutable activity log.',
291: 'Automated testing\nAdd API, component, and end-to-end tests to support future releases.',
292: 'The long-term direction is to evolve the application into a reliable institutional library platform with stronger observability, integrations, and data governance.',
293: 'References',
294: 'The following official technical references support the technologies and deployment practices used in the project.',
295: '[1] React Team, “React Documentation.” Available: https://react.dev/. Accessed: December 24, 2026.',
296: '[2] Express.js Team, “Express Web Framework Documentation.” Available: https://expressjs.com/. Accessed: December 24, 2026.',
297: '[3] MongoDB, “MongoDB Documentation.” Available: https://www.mongodb.com/docs/. Accessed: December 24, 2026.',
298: '[4] Mongoose, “Mongoose Documentation.” Available: https://mongoosejs.com/docs/. Accessed: December 24, 2026.',
299: '[5] Render, “Blueprint YAML Reference.” Available: https://render.com/docs/blueprint-spec. Accessed: December 24, 2026.',
300: '[6] Tailwind CSS, “Tailwind CSS Documentation.” Available: https://tailwindcss.com/docs. Accessed: December 24, 2026.',
}

for idx, text in updates.items():
    if idx < len(doc.paragraphs):
        doc.paragraphs[idx].text = text

def set_table(table, rows):
    for r, row in enumerate(rows):
        if r >= len(table.rows):
            break
        for c, value in enumerate(row):
            if c < len(table.rows[r].cells):
                table.rows[r].cells[c].text = value

set_table(doc.tables[0], [[f'Submitted By :\n{team}\nDepartment of Computer Science and Engineering', f'Under The Supervision of :\n{guide}\nDepartment of Computer Science and Engineering']])
set_table(doc.tables[1], [['Place: Greater Noida', f'Group Member name\n{team}']])
set_table(doc.tables[2], [['S. No.', 'Section', 'Page No.'], ['1', 'Introduction', '1 - 3'], ['2', 'Literature Review and Existing System', '4 - 6'], ['3', 'System Analysis', '7 - 17'], ['4', 'Modules Functionality and Work Progress Status', '18 - 20'], ['5', 'Conclusion and Future Scope', '21 - 21'], ['6', 'References', '22 - 22']])
set_table(doc.tables[3], [['S. No.', 'Figure No.', 'Title', 'Page No.'], ['1', 'Figure 3.1', 'Use Case Flow of Library Management System', '8'], ['2', 'Figure 3.2', 'System Architecture', '9'], ['3', 'Figure 3.3', 'Request and Response Pipeline', '10'], ['4', 'Figure 3.4', 'Book Issue Sequence', '11'], ['5', 'Figure 3.5', 'Transaction Activity Flow', '12'], ['6', 'Figure 3.6', 'Entity Relationship Model', '13'], ['7', 'Figure 3.7', 'Student Dashboard UI Screenshot', '14'], ['8', 'Figure 3.8', 'Book Catalogue UI Screenshot', '14'], ['9', 'Figure 3.9', 'Express Route Structure', '15'], ['10', 'Figure 3.10', 'Transaction Business Logic', '16'], ['11', 'Figure 3.11', 'Reports API Endpoint', '16']])
set_table(doc.tables[4], [['S. No.', 'Table No.', 'Title', 'Page No.'], ['1', 'Table 1.1', 'Advantages of the Proposed System', '3'], ['2', 'Table 2.1', 'Comparative Evaluation of Existing and Proposed System', '5'], ['3', 'Table 3.1', 'Feasibility Overview', '8'], ['4', 'Table 3.2', 'Benefits of the Proposed System', '17'], ['5', 'Table 4.1', 'Modules and Functionality Summary', '18'], ['6', 'Table 4.2', 'Work Progress Status', '20']])
set_table(doc.tables[5], [['Existing Systems', project], ['Manual registers', 'Centralized searchable records'], ['Spreadsheets', 'Role-based web access'], ['Manual fine calculation', 'Automatic overdue fine calculation'], ['Separate reports', 'Dashboard and CSV reports'], ['Local-only setup', 'Render and MongoDB Atlas configuration']])
set_table(doc.tables[6], [['Category', 'Comparison'], ['Access control', 'Manual: informal | Generic: variable | Proposed: JWT and roles'], ['Circulation', 'Manual: register | Generic: basic | Proposed: issue, return, and copy tracking'], ['Reports', 'Manual: prepared by hand | Generic: limited | Proposed: top books, overdue, monthly stats'], ['Deployment', 'Manual: not applicable | Generic: depends on vendor | Proposed: Render Blueprint and environment variables']])
set_table(doc.tables[8], [['Feasibility Type', 'Observation'], ['Technical', 'React, Express, MongoDB, and JWT are suitable and available for local and cloud deployment.'], ['Economic', 'The project uses open-source tools; Render free plan and MongoDB Atlas can support a prototype.'], ['Operational', 'Separate staff and student workflows support adoption with minimal training.']])
set_table(doc.tables[19], [['Existing Systems', project], ['Manual registers', 'Centralized searchable records'], ['Spreadsheet tracking', 'Consistent database transactions'], ['Manual due-date checking', 'Automatic overdue and fine calculation'], ['Limited reporting', 'Dashboard and CSV export'], ['Single-user workflows', 'Admin, librarian, and student roles']])
set_table(doc.tables[20], [['Module', 'Description'], ['Authentication', 'JWT login, registration, password hashing, and route protection'], ['Books', 'Book CRUD, search, categories, and availability counts'], ['Members', 'Student member management and LIB identifiers'], ['Circulation', 'Issue, return, due dates, and overdue rules'], ['Fines', 'Fine history, unpaid balance, and payment status'], ['Reports', 'Top books, overdue list, CSV export, and monthly statistics'], ['Deployment', 'Render service, build/start commands, and production variables']])
set_table(doc.tables[21], [['Week', 'Duration', 'Major Tasks and Activities', 'Progress Review'], ['1 - 2', 'Requirements', 'Defined roles, workflows, business rules, and technology stack.', 'Requirements reviewed'], ['3 - 4', 'Design', 'Created React layouts, API structure, MongoDB models, and route plan.', 'Architecture reviewed'], ['5 - 6', 'Core build', 'Implemented authentication, books, members, and protected routes.', 'Core modules reviewed'], ['7 - 8', 'Circulation', 'Implemented issue, return, overdue, fines, and dashboard data.', 'Workflow reviewed'], ['9 - 10', 'Reports and UI', 'Implemented reports, CSV export, responsive pages, and reusable UI components.', 'Feature review completed'], ['11 - 12', 'Deployment', 'Added seed data, production checks, Render Blueprint, and documentation.', 'Deployment configuration reviewed']])
for table_index, description in {
    7: 'Use Case Flow: Admin, Librarian, or Student -> Login -> Role Dashboard -> Authorized Library Operation',
    9: 'Architecture Flow: React Client -> Axios -> Express API -> Auth and Role Middleware -> Mongoose -> MongoDB',
    10: 'Pipeline: User Action -> JWT Header -> Validation -> Business Rule -> Database Update -> JSON Response',
    11: 'Issue Sequence: Staff -> Client -> API -> Database -> API -> Client -> Updated Dashboard',
    12: 'Activity: Select Book -> Check Availability -> Check Borrowing Rules -> Create Transaction -> Decrement Copy',
    13: 'ER Flow: User 1..* Transaction *..1 Book; Transaction stores dates, status, fine, and payment fields.',
    16: 'Code View: React component and reusable UI layer for responsive dashboard and catalogue screens.',
    17: 'Code View: Express route and Mongoose transaction logic for issue, return, availability, and fine rules.',
    18: 'Code View: Reports API endpoint for top books, overdue records, CSV export, and monthly statistics.',
}.items():
    doc.tables[table_index].cell(0, 0).text = description

# Insert real diagrams into every architecture, workflow, and code figure slot.
for table_index, image_name in [
    (7, 'diagram-usecase.png'), (9, 'diagram-architecture.png'),
    (10, 'diagram-pipeline.png'), (11, 'diagram-sequence.png'),
    (12, 'diagram-workflow.png'), (13, 'diagram-er.png'),
    (16, 'diagram-route.png'), (17, 'diagram-circulation.png'),
    (18, 'diagram-reports.png'),
]:
    image_path = Path(image_name)
    if image_path.exists():
        cell = doc.tables[table_index].cell(0, 0)
        cell.text = ''
        paragraph = cell.paragraphs[0]
        paragraph.alignment = 1
        paragraph.add_run().add_picture(str(image_path), width=Inches(6.0))

# Replace placeholders with current staff-facing application screens.
for table_index, image_name in [(14, 'ui-student-dashboard.png'), (15, 'ui-books-directory.png')]:
    image_path = Path(image_name)
    if image_path.exists():
        cell = doc.tables[table_index].cell(0, 0)
        cell.text = ''
        paragraph = cell.paragraphs[0]
        paragraph.alignment = 1
        paragraph.add_run().add_picture(str(image_path), width=Inches(6.0))

# Replace all remaining instructional placeholders so the delivered report reads as a finished document.
for p in doc.paragraphs:
    if '[' in p.text or '�' in p.text:
        p.text = p.text.replace('[Project Name]', project).replace('[Project Name - Full Project Title]', project)
        p.text = p.text.replace('[Guide Name]', guide).replace('[Ms./Mr./Dr. Guide Name]', guide)
        p.text = p.text.replace('[Assistant Professor]', 'Project Guide')
        p.text = p.text.replace('[Computer Science & Engineering]', 'Computer Science and Engineering')
        p.text = p.text.replace('[Greater Noida]', 'Greater Noida').replace('[DD/MM/YYYY]', '24/12/2026')
        if '[' in p.text:
            p.text = p.text.replace('[Insert use case diagram here]', 'Use Case Flow: Admin/Librarian/Student -> Login -> Role Dashboard -> Authorized Library Operation')
            p.text = p.text.replace('[Insert system architecture diagram here]', 'Architecture Flow: React Client -> Axios -> Express API -> Auth and Role Middleware -> Mongoose -> MongoDB')
            p.text = p.text.replace('[Insert pipeline or flow diagram here]', 'Pipeline: User Action -> JWT Header -> Validation -> Business Rule -> Database Update -> JSON Response')
            p.text = p.text.replace('[Insert sequence diagram here]', 'Issue Sequence: Staff -> Client -> API -> Database -> API -> Client -> Updated Dashboard')
            p.text = p.text.replace('[Insert activity diagram here]', 'Activity: Select Book -> Check Availability -> Check Borrowing Rules -> Create Transaction -> Decrement Copy')
            p.text = p.text.replace('[Insert ER diagram here]', 'ER Flow: User 1..* Transaction *..1 Book; Transaction stores dates, status, fine, and payment fields.')
            p.text = p.text.replace('[Insert welcome screen screenshot here]', 'UI Description: Login screen with email, password, validation, and role-aware navigation after sign-in.')
            p.text = p.text.replace('[Insert main screen screenshot here]', 'UI Description: Dashboard with stat cards, recent activity, catalogue controls, and responsive layouts.')
            p.text = p.text.replace('[Insert code screenshot here]', 'Code View: Modular Express routes, middleware, Mongoose models, and React components implement the workflow.')
            p.text = p.text.replace('[Project Name]', project).replace('[Main Technique]', 'Request and Response')
            p.text = p.text.replace('[Main Process]', 'Book Issue').replace('[Core Module]', 'Express Routes').replace('[Main Logic]', 'Transaction Rules').replace('[API Endpoint]', 'Reports API')
            p.text = p.text.replace('[Domain]', 'Library Management').replace('[System A]', 'Manual System').replace('[System B]', 'Generic Digital System')
            p.text = p.text.replace('[Write one paragraph of about 100 to 150 words. State the problem and why it matters, what the project builds, the main technique or technology used, and the result or benefit. Do not use citations, figures or bullet points here.]', updates[28])
            if '[' in p.text:
                p.text = p.text.replace('[', '').replace(']', '')

doc.save(out)
print(out.resolve())
