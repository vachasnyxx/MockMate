"""Curated interview question bank (static seed data)."""

CATEGORY_ORDER = ["HR", "Technical", "Coding & SQL", "Project", "Company Specific"]

# (category, company, difficulty, topic, question, answer)
_RAW = [
    # ---------------- HR ----------------
    ("HR", "", "Easy", "Introduction", "Tell me about yourself.", "Use a 60-90 second pitch: who you are, your degree, 2-3 key skills with proof (projects/internships), and why you are excited about this role. End with a hook toward the role."),
    ("HR", "", "Easy", "Self-awareness", "What are your greatest strengths and weaknesses?", "Name 2 strengths backed by a quick example. For the weakness, give a real one plus the concrete step you are taking to improve it."),
    ("HR", "", "Easy", "Motivation", "Why should we hire you?", "Map 2-3 of your strongest skills directly to the job's needs, cite proof from projects, and show genuine enthusiasm for the company's work. Confident, not boastful."),
    ("HR", "", "Medium", "Teamwork", "Describe a time you faced a challenge in a team project and how you handled it.", "Use STAR: Situation, Task, Action, Result. Focus on what you personally did - how you communicated, split work or resolved a conflict - and end with a clear outcome."),
    ("HR", "", "Easy", "Career Goals", "Where do you see yourself in 5 years?", "Show realistic ambition aligned with the role: strong in your domain in 2-3 years, mentoring juniors or leading a module in 5. Tie it back to learning at this company."),
    ("HR", "", "Medium", "Resilience", "Tell me about a failure and what you learned from it.", "Pick a genuine failure (not a humble-brag). Own your part, explain the root cause, the fix you applied, and what changed in your process afterwards."),
    ("HR", "", "Easy", "Company Fit", "Why do you want to join our company?", "Mention 2 specifics - products, tech stack, culture or growth opportunities - and connect them to your own interests and skills. Avoid generic lines."),
    ("HR", "", "Medium", "Pressure", "How do you handle tight deadlines or stress?", "Explain your method: break work into tasks, prioritise by impact, communicate risks early, and stay calm. Give one short example of a deadline you met."),
    ("HR", "", "Easy", "Adaptability", "Are you comfortable learning new technologies or relocating for work?", "Say yes with evidence: mention a tech you learned quickly for a project and your approach to picking up new tools. Be honest about any constraints."),
    # ---------------- Technical ----------------
    ("Technical", "", "Easy", "Python", "What is the difference between a list and a tuple in Python?", "Lists are mutable and use square brackets; tuples are immutable and use parentheses. Tuples are hashable (usable as dict keys), slightly faster, and good for fixed data."),
    ("Technical", "", "Medium", "Python", "Explain decorators in Python with an example.", "A decorator is a function that wraps another function to add behaviour without modifying it. It takes a function, returns a wrapper, and is applied with @decorator. Uses: logging, timing, auth."),
    ("Technical", "", "Medium", "Python", "What are generators and how do they differ from normal functions?", "A generator uses yield to produce values lazily, one at a time, instead of building a full list in memory. It saves memory for large streams and preserves state between yields."),
    ("Technical", "", "Medium", "Python", "Explain the difference between shallow copy and deep copy.", "A shallow copy creates a new container but shares nested objects, so mutating a nested list affects both. A deep copy (copy.deepcopy) recursively copies nested objects, making them independent."),
    ("Technical", "", "Hard", "Python", "What is the GIL in Python and how does it affect multithreading?", "The Global Interpreter Lock lets only one thread execute Python bytecode at a time in CPython. It blocks true parallel CPU-bound threads; use multiprocessing for CPU work and threads/async for I/O."),
    ("Technical", "", "Easy", "OOP", "Explain the four pillars of OOP with real-world examples.", "Encapsulation: bundling data and methods, hiding internals (bank account). Abstraction: exposing only essentials (car pedals hide engine details). Inheritance: Dog reuses Animal (is-a). Polymorphism: area() behaves differently for Circle and Square."),
    ("Technical", "", "Medium", "OOP", "What is the difference between an abstract class and an interface?", "An abstract class can hold state and partial implementation for an is-a relationship with shared code. An interface declares only a contract (capability) and supports multiple implementation."),
    ("Technical", "", "Medium", "OOP", "Explain method overloading vs method overriding.", "Overloading is compile-time polymorphism: same method name with different parameters. Overriding is runtime polymorphism: a subclass replaces a parent method with the same signature."),
    ("Technical", "", "Easy", "DBMS", "What is the difference between SQL and NoSQL databases?", "SQL databases are relational, table-based, schema-driven and ACID-compliant (MySQL, PostgreSQL). NoSQL databases are non-relational (documents, key-value, graph), schema-flexible and scale horizontally (MongoDB, Redis)."),
    ("Technical", "", "Medium", "DBMS", "Explain normalization (1NF, 2NF, 3NF) with an example.", "1NF: atomic values, no repeating groups. 2NF: 1NF + no partial dependency on part of a composite key. 3NF: 2NF + no transitive dependency. It reduces redundancy and update anomalies."),
    ("Technical", "", "Easy", "SQL", "What are joins? Explain INNER JOIN vs LEFT JOIN.", "Joins combine rows from two tables on a related column. INNER JOIN returns only matching rows in both tables. LEFT JOIN returns all left-table rows plus matches, with NULLs where none exist."),
    ("Technical", "", "Medium", "DBMS", "What is an index and how does it improve performance?", "An index is a sorted data structure (usually a B-tree) on one or more columns that lets the database find rows without scanning the whole table. It speeds reads but slows writes and uses storage."),
    ("Technical", "", "Medium", "DBMS", "Explain ACID properties in databases.", "Atomicity: all-or-nothing. Consistency: valid state to valid state. Isolation: concurrent transactions do not interfere. Durability: committed data survives crashes. Together they make transactions reliable."),
    ("Technical", "", "Easy", "DSA", "What is the time complexity of binary search and why?", "O(log n). Each step halves the search range by comparing with the middle element, so steps grow logarithmically. It requires the array to be sorted."),
    ("Technical", "", "Medium", "DSA", "Explain how a hash table works and how collisions are handled.", "A hash function maps a key to an index in an array of buckets, giving O(1) average lookup. Collisions are handled by separate chaining (linked lists) or open addressing (linear/quadratic probing, double hashing)."),
    ("Technical", "", "Medium", "DSA", "Compare BFS and DFS with use cases.", "BFS explores level by level using a queue - shortest path in unweighted graphs. DFS goes deep using a stack or recursion - cycle detection, topological sort, connected components and tree problems."),
    ("Technical", "", "Easy", "OS", "What is the difference between a process and a thread?", "A process is a running program with its own memory space; a thread is a lightweight unit of execution inside a process sharing its memory. Threads are cheaper to create and communicate; processes are more isolated."),
    ("Technical", "", "Easy", "Networks", "Explain TCP vs UDP.", "TCP is connection-oriented, reliable, ordered with acknowledgements and congestion control (web, email, files). UDP is connectionless, best-effort and faster with lower overhead (streaming, gaming, VoIP, DNS)."),
    ("Technical", "", "Medium", "Networks", "What happens when you type a URL in the browser and press Enter?", "DNS resolves the domain to an IP; the browser opens a TCP connection (TLS handshake for HTTPS), sends an HTTP request, the server responds, and the browser parses HTML, fetches assets and renders the page."),
    ("Technical", "", "Easy", "JavaScript", "What is the difference between == and === in JavaScript?", "== compares after type coercion, so '5' == 5 is true. === compares both value and type without coercion, so '5' === 5 is false. Prefer === to avoid surprising conversions."),
    ("Technical", "", "Medium", "React", "Explain how React's virtual DOM works.", "React keeps a lightweight virtual DOM tree. On state change it builds a new tree, diffs it with the previous one, and updates only the changed parts of the real DOM in batches - making updates fast and predictable."),
    ("Technical", "", "Medium", "Web", "What is REST and what makes an API RESTful?", "REST is an architectural style where resources are identified by URLs and acted on with standard HTTP methods. A RESTful API is stateless, uses proper status codes and is resource-oriented (e.g. /users/1)."),
    # ---------------- Coding & SQL ----------------
    ("Coding & SQL", "", "Easy", "Strings", "Reverse a string without using the built-in reverse method.", "Use two pointers swapping from both ends, or a loop that prepends each character. Two-pointer is O(n) time and O(1) extra space on a list of characters."),
    ("Coding & SQL", "", "Easy", "Strings", "Check if a string is a palindrome.", "Use two pointers from both ends moving inward while characters match (ignore case/punctuation if required). O(n) time and O(1) space."),
    ("Coding & SQL", "", "Medium", "Arrays", "Find the second largest number in an array.", "Traverse once keeping largest and second_largest, updating both while ignoring duplicates. Return -1 if no second distinct number exists. O(n) time, O(1) space."),
    ("Coding & SQL", "", "Medium", "Arrays", "How would you find duplicate elements in an array?", "Use a hash set: iterate and if the element is already in the set it is a duplicate, else add it. O(n) time and space. For a small known range, a frequency array also works."),
    ("Coding & SQL", "", "Medium", "SQL", "Write a SQL query to find the second highest salary from an Employee table.", "SELECT MAX(salary) AS second_highest FROM employee WHERE salary < (SELECT MAX(salary) FROM employee); Or use DENSE_RANK() OVER (ORDER BY salary DESC) and filter rank = 2."),
    ("Coding & SQL", "", "Easy", "SQL", "Write a SQL query to count employees in each department.", "SELECT department_id, COUNT(*) AS total FROM employee GROUP BY department_id; GROUP BY groups rows per department and COUNT(*) counts each group."),
    ("Coding & SQL", "", "Hard", "SQL", "Write a SQL query to find employees who earn more than their department average.", "SELECT e.name, e.salary FROM employee e JOIN (SELECT department_id, AVG(salary) AS avg_sal FROM employee GROUP BY department_id) d ON e.department_id = d.department_id WHERE e.salary > d.avg_sal; Alternatively use AVG(salary) OVER (PARTITION BY department_id)."),
    ("Coding & SQL", "", "Medium", "Strings", "Given a string, find the first non-repeating character.", "Two passes: first count frequency of each character using a dict or 26-size array, then scan left to right and return the first character with count 1. O(n) time."),
    # ---------------- Project ----------------
    ("Project", "", "Easy", "Motivation", "Why did you build your project and what problem does it solve?", "State the real problem, who faces it, and your simple solution. Show why it mattered to you and what the working product does today."),
    ("Project", "", "Medium", "Architecture", "Explain the architecture of your project.", "Walk through the layers: client (UI) -> API/server (business logic, auth) -> database, plus external services. Trace the data flow for one key feature so the interviewer can picture it."),
    ("Project", "", "Easy", "Tech Choices", "Which technologies did you use in your project and why?", "Name each main tech and the reason (e.g. React for a reactive UI, FastAPI for a fast typed Python API, SQLite for zero-setup storage). Comparing a rejected alternative shows real understanding."),
    ("Project", "", "Medium", "Problem Solving", "What was the biggest challenge you faced in your project and how did you solve it?", "Pick one genuine technical issue. Explain how you debugged it, the options you considered, what you changed and the outcome."),
    ("Project", "", "Medium", "DB Design", "Explain your database design.", "List the main tables/collections and key columns, the relationships (one-to-many, many-to-many) and why you normalised it that way. Mention indexes or constraints you added."),
    ("Project", "", "Hard", "Scalability", "What improvements would you make if your app had 10,000 users?", "Mention caching (Redis), pagination, database indexes, background jobs for heavy tasks, object storage/CDN, rate limiting, horizontal scaling and monitoring. Prioritise the 2-3 biggest bottlenecks first."),
    # ---------------- Company Specific ----------------
    ("Company Specific", "TCS", "Easy", "OOP", "Explain the difference between abstraction and encapsulation.", "Abstraction hides complexity by showing only essential features (interface/abstract class). Encapsulation hides data inside a class and exposes controlled access via methods (private fields + getters/setters)."),
    ("Company Specific", "TCS", "Easy", "Project", "What is your favourite project and why?", "Describe the project in 3-4 lines, your specific contribution, one challenge you solved and why it interests you. Keep it concise and enthusiastic."),
    ("Company Specific", "TCS", "Medium", "Debugging", "How would you debug a web page that loads slowly?", "Check the network tab for slow or large requests, compress and lazy-load images, minify and bundle JS, enable caching, profile API/database response time and remove blocking scripts."),
    ("Company Specific", "Infosys", "Easy", "SQL", "What are the different types of joins in SQL?", "INNER (matching rows), LEFT (all left rows + matches), RIGHT (all right rows + matches), FULL OUTER (all rows from both) and CROSS JOIN (cartesian product). Mention self-join for hierarchical tables."),
    ("Company Specific", "Infosys", "Medium", "SDLC", "Explain the software development life cycle (SDLC).", "Phases: requirements, design, implementation, testing, deployment and maintenance. Iterative models like Agile deliver in sprints with continuous feedback."),
    ("Company Specific", "Infosys", "Easy", "Teamwork", "How do you handle a disagreement with a teammate?", "Listen to their point, focus on the goal not egos, show evidence or a prototype to compare options, and escalate to a mentor only if needed. Add a one-line example if possible."),
    ("Company Specific", "Amazon", "Medium", "Ownership", "Tell me about a time you took ownership beyond your responsibility.", "Use STAR and emphasise that you noticed a gap, acted without waiting, involved the right people and delivered a measurable result (Ownership / Customer Obsession)."),
    ("Company Specific", "Amazon", "Hard", "Decision Making", "Describe a time you had to make a decision with incomplete data.", "Explain how you weighed risk, identified what information mattered most, distinguished reversible from irreversible decisions, acted on the best available data and learned from the outcome."),
    ("Company Specific", "Amazon", "Medium", "Feedback", "Tell me about a time you received tough feedback and how you used it.", "Be candid: what the feedback was, your first reaction, the specific change you made and the result. Show self-awareness and a growth mindset."),
    ("Company Specific", "Accenture", "Easy", "Cloud", "What is cloud computing? Name some benefits.", "Delivering computing services (servers, storage, databases, software) over the internet on demand. Benefits: pay-as-you-go cost, scalability, reliability, global availability and no hardware maintenance. Examples: AWS, Azure, GCP."),
    ("Company Specific", "Accenture", "Medium", "Communication", "How would you explain your project to a non-technical person?", "Avoid jargon, use a simple analogy, focus on the problem, what it does and the benefit, then invite questions."),
    ("Company Specific", "Accenture", "Easy", "AI", "What is the difference between AI and ML?", "AI is the broad field of machines performing tasks that need intelligence; ML is a subset of AI where systems learn patterns from data to make predictions without explicit programming. Deep learning is a subset of ML."),
]


def get_questions() -> list[dict]:
    questions = []
    for i, (category, company, difficulty, topic, question, answer) in enumerate(_RAW, start=1):
        questions.append(
            {
                "id": f"q-{i}",
                "category": category,
                "company": company or None,
                "difficulty": difficulty,
                "topic": topic,
                "question": question,
                "answer": answer,
            }
        )
    return questions
