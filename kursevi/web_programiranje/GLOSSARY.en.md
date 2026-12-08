# Teaching model for the Web Programming course

## Course language

**Topic**:
One course unit: the title, outcome, and steps of one lecture.
_Avoid_: Week

**Topic foundations**:
Within a topic, the minimum explanation of concepts and a guided example before an exercise requiring those concepts.

**Comprehension question**:
A question testing the application of previously explained concepts, with an explanation of the answer.
_Avoid_: A question requiring material not yet covered.

**Main question**:
The class's only discussion. Its conversation time budget belongs to this question.
_Avoid_: A quiz for every concept.

**Reserve question**:
A second question in the same class, opened only after the main question has been clarified.
_Avoid_: A second mandatory discussion.

**Progressive topic plan**:
A sequence in which each topic's tasks use previously introduced foundations and clearly marked new concepts.
_Avoid_: Weekly plan

**Connecting example**:
One application revisited throughout the lectures to demonstrate new concepts and the consequences of decisions through a familiar scenario.

**Overview subject**:
An area introduced through the problem it solves, its central idea, and a short example or question, without detailed treatment. It is not a course unit.
_Avoid_: Topic, Palette

**Class website**:
The interactive lecture flow that replaces slides and embeds the connecting example.
_Avoid_: Presentation, slides

**Palette**:
One appearance of the class website. The four palettes are Blue, Charcoal, Sand, and Terracotta.
_Avoid_: Topic, Overview subject.

**Class editor**:
The place on the class website where one snippet of the already working connecting example is edited.
_Avoid_: Empty project, exercise.

**Working copy**:
The student's copy of a file in this browser.
_Avoid_: Mode

**Local state**:
One record of the class website in this browser: topic progress, settings, palette, and notes. It is not sent to the server and does not contain working copies.
_Avoid_: Profile, account.

**Note**:
A bookmark for one step with a short student comment, for example about something unclear. At most one per step; part of local state.
_Avoid_: Completed step, grade, saved step.

**Topic progress**:
The topic's steps that the student has opened, and the last opened step. It grows automatically and is not a grade.
_Avoid_: Grade, completed steps.

**Class bar**:
The row below the header containing topic selection, step selection, and the Material, Discussion, and Editor tabs.
_Avoid_: Slider, topic menu.

**Options**:
The header panel for palette, text size, usage mode, and local state.
_Avoid_: Settings (the mobile sheet containing the same sections), profile.

**Usage mode**:
Lectures or Independent study. Chosen on the first visit and changed later in Options.
_Avoid_: Editor mode, version.

**Embedded version**:
A snapshot of one file at the open step.
_Avoid_: Mode, file from disk

**DevTools**:
The browser's built-in tools for inspecting and changing this page's display. The document remains the same. The English name is DevTools.
_Avoid_: Tools, file editing, saving the document.

## State

**Reading**:
A measured or simulated value together with the time it refers to.

**Desired device state**:
The state requested by the user's command; it does not itself confirm that the change was applied.

**Server state**:
The state accepted and held by the server.
_Avoid_: Screen truth.

**Displayed state**:
The state this browser currently renders.
_Avoid_: Server state.

## Course material terms

**CSS box model**:
The rectangle CSS derives for an element's layout. It consists of content, padding, border, and margin. Its English name is box model.
_Avoid_: Element frame, box

**node**:
An item in the DOM tree. Elements, text, comments, and the document are nodes. The interface name is Node.
_Avoid_: Node.js, tag

**element**:
A DOM tree node representing a tag, with a name and attributes. Text is not an element. The interface name is Element.
_Avoid_: Tag, Document

**document**:
A node holding the whole DOM tree; it is not an element or a server file. The interface name is Document.
_Avoid_: HTML file, Element, window

**circuit switching**:
Reserving a communication path for a conversation. The path remains occupied even when no data is being sent.
_Avoid_: End-to-end connection.

**packet switching**:
Dividing a message into smaller units sharing the network. No separate communication path is reserved for each conversation.
_Avoid_: Reserved connection.

**communication path**:
The route data takes through a computer network from source to destination. It may include multiple routers and communication links. Different packets need not always follow the same path.
_Avoid_: End-to-end connection.

**communication link**:
A connection between two adjacent network devices. Breaking one does not erase data that has already arrived.

**shared network resources**:
Network capacity used by multiple conversations in turn. Packet switching does not leave it idle during pauses.
_Avoid_: Reserved channel.

**connection between endpoints**:
An agreement between two endpoints, such as a reliable byte stream. It is not a reserved communication path through the network.
_Avoid_: Wire.

**flag day**:
The day all networks switch to the same protocol. For the Internet, this was January 1, 1983.
_Avoid_: Flag celebration day.

**plugin**:
A program installed alongside the page to make a language work at all.
_Avoid_: Add-on.

**streaming**:
A transfer in which the picture starts before the last byte arrives.
_Avoid_: Phonetic transliteration of streaming.

**Eternal September**:
The point when a closed club becomes public. For Usenet, this was September 1993.
_Avoid_: Literal translation of Eternal September.

**blockchain**:
A record held by multiple parties in a chain. It is neither the Internet nor a page.
_Avoid_: Book on a chain, chain of blocks.

**ledger**:
A record held by a party. A bank holds its own. Multiple parties can hold the same one.
_Avoid_: Book.

**white paper**:
A document proposing a system. Bitcoin's was published in October 2008.
_Avoid_: White sheet of paper.

**cookie**:
An HttpOnly record the browser sends to the server with a request. It does not carry the role name.
_Avoid_: Biscuit.

**cache**:
A saved response with its own expiry time. Two saved responses need not share an expiry time.
_Avoid_: Phonetic transliteration of cache.

**credential**:
Data the server uses to identify itself to the database. The browser does not receive it.
_Avoid_: Phonetic transliteration of credential.

**opaque token**:
A session key carried by the browser without being interpreted by it. The server uses it to look up the role.
_Avoid_: Opaque key.

**Authentication**:
Establishing the identity of the party sending a request.
_Avoid_: Authorization, login, account, password, CORS.

**Authorization**:
Permission for the presented identity to execute a request. The server makes the decision, not the display.
_Avoid_: Authentication.

**client**:
The part loaded by the browser. In class, this is the Client tab.
_Avoid_: Front.

**framework**:
A server skeleton provided by others. The course does not introduce it.

**JavaScript engine**:
The program executing JavaScript. Chrome and Node.js use V8; Firefox uses SpiderMonkey. The runtime adds APIs the engine does not provide.
_Avoid_: Motor, JVM, runtime environment.

**runtime environment**:
The environment executing JavaScript, with APIs absent from the language itself. Browsers and Node.js are two examples. Its English name is runtime environment.
_Avoid_: JavaScript engine, lexical environment, execution environment, Web server, framework.

**Hoisting**:
A consequence of the definition pass when creating an execution context. The JavaScript engine reads definitions and records that context's declarations. During the execution pass, it executes statements and assignments. In the first pass, `var` is `undefined`, function declarations already hold functions, and `let` and `const` cannot yet be read. A function expression is not a function declaration: its name is recorded during the definition pass, but the function is created only when execution reaches the assignment.
_Avoid_: Moving source text to the beginning of a file. Interpreter is not the name of the definition pass.

**optional chaining**:
Continuing an access chain only when the value on the left is neither `null` nor `undefined`. The operator is `?.`. Its English name is optional chaining.
_Avoid_: Optional linking.

**scope**:
The part of a program in which a declaration is accessible. Its English name is scope.
_Avoid_: Scope of validity.

**lexical scope**:
The name-visibility rule determined by where code is written. Its English name is lexical scope.
_Avoid_: Lexical environment.

**lexical environment**:
The record of local bindings and values created while a scope executes. Its English name is lexical environment.
_Avoid_: Lexical scope.

**execution scope**:
The scope in which a piece of code is currently executing. Its English name is execution scope.
_Avoid_: Execution context.

**call stack**:
The list of active calls. The last added finishes first. Its English name is call stack.
_Avoid_: Invocation stack, callstack.
