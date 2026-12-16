// Original Lexicon sample content: one full Academic mock (Listening 40 Q, Reading 40 Q, Writing 2 tasks).
// It uses every question type the platform supports, so it doubles as a reference for content writers.
import type { ListeningContent, ModuleName, ReadingContent, Variant, WritingContent } from "./types";

interface SampleTest {
  title: string;
  module: ModuleName;
  variant: Variant;
  description: string;
  durationMinutes: number;
  content: ReadingContent | ListeningContent | WritingContent;
}

const AF = ["A", "B", "C", "D", "E", "F"].map((k) => ({ key: k, text: `Paragraph ${k}` }));

const reading: ReadingContent = {
  passages: [
    {
      id: "p1",
      title: "The Return of the Night Sky",
      subtitle: "You should spend about 20 minutes on Questions 1–13, which are based on Reading Passage 1.",
      paragraphs: [
        { label: "A", text: "For almost all of human history, a clear night revealed thousands of stars and the pale band of the Milky Way stretching from one horizon to the other. That view has now become a rarity. It is estimated that more than eight in ten people live under skies affected by artificial light, and in many parts of Europe and North America the Milky Way can no longer be seen by most residents at all. Children growing up in large cities may never have seen it." },
        { label: "B", text: "Astronomers were the first to raise the alarm. As early as the 1970s, observatories near growing cities found that the glow from streetlights and advertising signs was washing out faint stars and galaxies, making some research impossible. Several observatories were eventually moved to remote mountain tops at enormous expense, and new telescopes are now built only in the darkest places that can be found, often in deserts far from any town." },
        { label: "C", text: "It soon became clear that the problem was not limited to science. Newly hatched sea turtles find the ocean by moving towards the brightest horizon, which on a natural beach is the sea reflecting the night sky. On beaches lined with hotels and roads, the hatchlings crawl inland towards the lights instead, and many never reach the water. Most migrating birds travel at night, using the stars to navigate, and brightly lit buildings can draw them off course. Some circle the lights until they are exhausted." },
        { label: "D", text: "There may also be consequences for people. In darkness, the human body produces a hormone called melatonin, which helps to regulate sleep. Exposure to bright light at night, particularly light with a high proportion of blue, as produced by screens and some modern lamps, reduces the amount of melatonin the body makes. Studies have linked night-time light to poor sleep, but researchers are careful to point out that they have not proved that artificial light directly causes illness." },
        { label: "E", text: "The encouraging news is that much light pollution is the result of poor design rather than of lighting itself. A typical unshielded streetlamp sends a large share of its light sideways and upwards, where it is wasted. Shielded fixtures direct light downwards onto the road, warmer colours reduce the effect on wildlife, and lights can be dimmed late at night or switched on only when motion sensors detect a person or vehicle. Towns that have made these changes report lower energy bills with no rise in crime." },
        { label: "F", text: "Some regions have gone further and created dark-sky reserves, areas where outdoor lighting is strictly controlled. These reserves have proved popular with tourists who travel specifically to see the stars. Because the nights are longest in winter, visitors often arrive in the colder months, when hotels and restaurants in rural areas would otherwise be quiet. For many small communities, the night sky has become an unexpected source of income." },
      ],
      groups: [
        {
          id: "p1g1",
          type: "matching",
          variant: "information",
          instructions: "Reading Passage 1 has six paragraphs, A–F. Which paragraph contains the following information? Write the correct letter, A–F. NB You may use any letter more than once.",
          optionsTitle: "Paragraphs",
          options: AF,
          allowReuse: true,
          questions: [
            { id: "r1", text: "a reference to a financial benefit for local businesses", answer: "F" },
            { id: "r2", text: "an example of young animals moving in the wrong direction", answer: "C" },
            { id: "r3", text: "a figure showing how widespread the problem is", answer: "A" },
            { id: "r4", text: "a description of a costly response by scientists", answer: "B" },
          ],
        },
        {
          id: "p1g2",
          type: "tfng",
          instructions: "Do the following statements agree with the information given in Reading Passage 1? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, NOT GIVEN if there is no information on this.",
          questions: [
            { id: "r5", text: "Astronomers noticed the effects of artificial light before other groups did.", answer: "TRUE" },
            { id: "r6", text: "Most migrating birds travel during the day.", answer: "FALSE" },
            { id: "r7", text: "Scientists have proved that artificial light at night causes illness.", answer: "FALSE" },
            { id: "r8", text: "Shielded lamps cost more to install than unshielded lamps.", answer: "NOT GIVEN" },
            { id: "r9", text: "Dark-sky reserves receive most of their visitors in summer.", answer: "FALSE" },
          ],
        },
        {
          id: "p1g3",
          type: "completion",
          layout: "sentences",
          instructions: "Complete the sentences below. Choose ONE WORD ONLY from the passage for each answer.",
          template: "On a natural beach, sea turtle hatchlings move towards the brightest [[10]].\nMelatonin is a [[11]] that the body produces in darkness.",
          blanks: [
            { id: "10", answers: ["horizon"] },
            { id: "11", answers: ["hormone"] },
          ],
        },
        {
          id: "p1g4",
          type: "completion",
          layout: "summary",
          instructions: "Complete the summary using the list of words, A–F, below.",
          heading: "Reducing light pollution",
          template: "Much light pollution is caused by poor [[12]] rather than by lighting itself. Lights can be dimmed late at night, or switched on by motion [[13]] only when someone is nearby.",
          wordBank: [
            { key: "A", text: "design" },
            { key: "B", text: "sensors" },
            { key: "C", text: "cost" },
            { key: "D", text: "timers" },
            { key: "E", text: "colour" },
            { key: "F", text: "reserves" },
          ],
          blanks: [
            { id: "12", answers: ["A"] },
            { id: "13", answers: ["B"] },
          ],
        },
      ],
    },
    {
      id: "p2",
      title: "Harvesting the Fog",
      subtitle: "You should spend about 20 minutes on Questions 14–26, which are based on Reading Passage 2.",
      paragraphs: [
        { label: "A", text: "In some of the driest places on Earth, water arrives not as rain but as fog. Along certain desert coastlines, cold ocean currents cool the air above them, producing banks of fog that are carried inland by steady sea breezes. The best sites for collecting this moisture share three features: fog that occurs on many days of the year, a reliable wind, and hills or mountains near the coast, ideally between 400 and 1,000 metres high, where the fog is thickest." },
        { label: "B", text: "The equipment is remarkably simple. A large rectangle of fine mesh is stretched between two posts so that it faces the wind. As fog drifts through, tiny droplets strike the threads of the mesh and join together until they are heavy enough to run downwards. At the bottom of the mesh, a gutter catches the water, and a pipe carries it to a storage tank. A single large collector can produce several hundred litres on a foggy day without using any energy at all." },
        { label: "C", text: "The principle is not new. Certain trees in coastal fog belts capture moisture on their leaves, and the drips from their branches water the ground beneath them. Historical accounts describe island communities that relied on water collected beneath such trees. Modern fog nets are, in effect, an artificial version of these trees, designed to be cheap and easy to build from widely available materials." },
        { label: "D", text: "Early projects did not always succeed. In the 1980s and 1990s, several large installations produced impressive quantities of water for a few years and were then abandoned. Nets were torn by strong winds, and when the original funding came to an end, there was often little maintenance. In some cases, local people had not been involved in planning the project and felt no responsibility for it." },
        { label: "E", text: "Since then, researchers have worked to improve the mesh itself. A team led by engineer Lena Ortiz developed a material with much finer threads, which collected three times as much water as the standard mesh in field trials. Kofi Mensah has studied coatings that make droplets slide off the threads more quickly, so that less water evaporates or is blown away, although he found that the coatings lose their effect after a few months in the sun. Hana Sato has tested a three-dimensional mesh that can withstand strong winds without tearing." },
        { label: "F", text: "Today, the most successful projects are run by the communities that use the water. Villagers are trained to repair nets and clean gutters, and local committees decide how the water is shared. Fog collection will never replace large-scale water supplies, but for remote settlements it can provide a dependable source of clean water for drinking and small gardens." },
      ],
      groups: [
        {
          id: "p2g1",
          type: "matching",
          variant: "headings",
          instructions: "Reading Passage 2 has six paragraphs, A–F. Choose the correct heading for paragraphs A–E from the list of headings below.",
          optionsTitle: "List of Headings",
          options: [
            { key: "i", text: "An ancient idea given a modern form" },
            { key: "ii", text: "How the equipment captures water" },
            { key: "iii", text: "Problems that limited success" },
            { key: "iv", text: "Communities take responsibility" },
            { key: "v", text: "Improving the material" },
            { key: "vi", text: "The high cost of transporting water" },
            { key: "vii", text: "Where fog collection works best" },
            { key: "viii", text: "A worldwide network of scientists" },
          ],
          allowReuse: false,
          questions: [
            { id: "r14", text: "Paragraph A", answer: "vii" },
            { id: "r15", text: "Paragraph B", answer: "ii" },
            { id: "r16", text: "Paragraph C", answer: "i" },
            { id: "r17", text: "Paragraph D", answer: "iii" },
            { id: "r18", text: "Paragraph E", answer: "v" },
          ],
        },
        {
          id: "p2g2",
          type: "matching",
          variant: "features",
          instructions: "Look at the following findings and the list of researchers below. Match each finding with the correct researcher, A, B or C. NB You may use any letter more than once.",
          optionsTitle: "List of Researchers",
          options: [
            { key: "A", text: "Lena Ortiz" },
            { key: "B", text: "Kofi Mensah" },
            { key: "C", text: "Hana Sato" },
          ],
          allowReuse: true,
          questions: [
            { id: "r19", text: "a design that is not damaged by strong winds", answer: "C" },
            { id: "r20", text: "a way of making water leave the surface more quickly", answer: "B" },
            { id: "r21", text: "a material that tripled the amount of water collected", answer: "A" },
            { id: "r22", text: "a treatment that becomes less effective over time", answer: "B" },
          ],
        },
        {
          id: "p2g3",
          type: "completion",
          layout: "diagram",
          instructions: "Label the diagram below. Choose ONE WORD ONLY from the passage for each answer.",
          heading: "A fog collector",
          image: "/samples/fog-collector.svg",
          template: "- Fog droplets strike the fine [[23]] and join together\n- Water runs down into the [[24]] at the bottom\n- A pipe carries the water to a storage tank",
          blanks: [
            { id: "23", answers: ["mesh"] },
            { id: "24", answers: ["gutter"] },
          ],
        },
        {
          id: "p2g4",
          type: "completion",
          layout: "summary",
          instructions: "Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.",
          heading: "Why early projects failed",
          template: "Some early fog-collection projects were abandoned after a few years. Nets were damaged by strong [[25]], and once the funding stopped there was often little [[26]] of the equipment.",
          blanks: [
            { id: "25", answers: ["winds", "wind"] },
            { id: "26", answers: ["maintenance"] },
          ],
        },
      ],
    },
    {
      id: "p3",
      title: "In Defence of Boredom",
      subtitle: "You should spend about 20 minutes on Questions 27–40, which are based on Reading Passage 3.",
      paragraphs: [
        { text: "Few feelings are as universally disliked as boredom. We describe it as something to be killed or escaped, and most of us will go to considerable lengths to avoid it. Yet a growing number of psychologists argue that boredom deserves a better reputation. Far from being a useless emotion, they suggest, it may be a signal that pushes us to look for something more meaningful to do." },
        { text: "It is often claimed that modern technology has ended boredom altogether. This is not quite right. Boredom has not disappeared; rather, we interrupt it so quickly that it never has a chance to develop. When people feel bored, they often reach for their phones within seconds, and the brief discomfort is replaced by a stream of messages, videos and news. The feeling is not removed, only postponed, and many people report feeling more restless, not less, after an hour of scrolling." },
        { text: "Interest in the benefits of boredom grew after a series of experiments on creativity. In one well-known study, participants were first asked to spend fifteen minutes copying numbers from a phone book, a task chosen precisely because it was dull. They were then asked to think of as many uses as possible for a pair of plastic cups. Compared with a group who had skipped the copying task, the bored participants produced more ideas, and their ideas were judged to be more original." },
        { text: "The explanation offered by the researchers is that boredom encourages daydreaming, and daydreaming allows the mind to connect ideas that are not usually linked. I find this explanation attractive, but the evidence should be treated with some caution. The studies involved small groups of volunteers, mostly university students, and creativity is notoriously difficult to measure. It would be unwise to conclude that boredom always makes people more inventive." },
        { text: "There is, however, a second and perhaps more important benefit. Boredom forces us to ask what we would rather be doing, and that question can lead to change. People who tolerate boredom for a while, instead of escaping it, sometimes use the time to reflect on their lives and set new goals. Some psychologists believe that constant stimulation may reduce our ability to concentrate, because we become used to switching attention every few seconds." },
        { text: "I am not suggesting that we should throw away our phones. They are useful tools, and much of what they offer is valuable. The difficulty is that they make it almost impossible for boredom to turn into reflection. A long train journey once meant hours of looking out of the window, and many people remember such journeys as times when they did their best thinking. Today the same journey is usually filled from start to finish." },
        { text: "A modest experiment is open to anyone. Next time you take a short walk, leave your phone at home and notice what your mind does when it has nothing to hold on to. The first few minutes may be uncomfortable. But if the research is even partly right, the discomfort may be the beginning of something useful." },
      ],
      groups: [
        {
          id: "p3g1",
          type: "ynng",
          instructions: "Do the following statements agree with the claims of the writer in Reading Passage 3? Choose YES if the statement agrees with the claims of the writer, NO if the statement contradicts the claims of the writer, NOT GIVEN if it is impossible to say what the writer thinks about this.",
          questions: [
            { id: "r27", text: "Boredom is a feeling that most people try to avoid.", answer: "YES" },
            { id: "r28", text: "Modern technology has made boredom disappear completely.", answer: "NO" },
            { id: "r29", text: "Schools should give children more unstructured free time.", answer: "NOT GIVEN" },
            { id: "r30", text: "The experiments on boredom and creativity are fully convincing.", answer: "NO" },
          ],
        },
        {
          id: "p3g2",
          type: "mcq",
          instructions: "Choose the correct letter, A, B, C or D.",
          questions: [
            { id: "r31", text: "In the study described in the third paragraph, participants who copied numbers first", options: ["found the cup task more difficult.", "produced more original ideas.", "gave up on the second task sooner.", "said they preferred the copying task."], answer: "B" },
            { id: "r32", text: "The writer mentions the long train journey to illustrate", options: ["how travel has become more comfortable.", "the value of time without distractions.", "why people dislike public transport.", "how phones help people work while travelling."], answer: "B" },
            { id: "r33", text: "According to the writer, the main problem with phones is that they", options: ["are expensive to replace.", "provide mostly worthless content.", "stop boredom from developing into reflection.", "make people less sociable."], answer: "C" },
          ],
        },
        {
          id: "p3g3",
          type: "mcq_multi",
          instructions: "Choose TWO letters, A–E.",
          text: "Which TWO benefits of boredom does the writer mention?",
          options: ["improved memory", "more creative thinking", "better physical health", "setting new goals", "stronger friendships"],
          choose: 2,
          answers: ["B", "D"],
        },
        {
          id: "p3g4",
          type: "matching",
          variant: "sentence_endings",
          instructions: "Complete each sentence with the correct ending, A–E, below.",
          optionsTitle: "Endings",
          options: [
            { key: "A", text: "connect ideas that are not usually linked." },
            { key: "B", text: "reach for their phones within seconds." },
            { key: "C", text: "may reduce our ability to concentrate." },
            { key: "D", text: "become more productive at work." },
            { key: "E", text: "causes serious physical illness." },
          ],
          allowReuse: false,
          questions: [
            { id: "r36", text: "When people feel bored, they often", answer: "B" },
            { id: "r37", text: "Daydreaming allows the mind to", answer: "A" },
            { id: "r38", text: "Some psychologists believe that constant stimulation", answer: "C" },
          ],
        },
        {
          id: "p3g5",
          type: "completion",
          layout: "short_answer",
          instructions: "Answer the questions below. Choose NO MORE THAN TWO WORDS from the passage for each answer.",
          template: "What did participants copy from a phone book? [[39]]\nWhat does the writer suggest leaving at home on a short walk? [[40]]",
          blanks: [
            { id: "39", answers: ["(phone) numbers"] },
            { id: "40", answers: ["(your) phone", "(a) phone", "(the) phone"] },
          ],
        },
      ],
    },
  ],
};

const listening: ListeningContent = {
  parts: [
    {
      id: "lp1",
      title: "Part 1",
      context: "A man is phoning a community centre to register as a volunteer.",
      transcript: [
        "Narrator: Part 1. You will hear a man phoning a community centre about volunteering. First, you have some time to look at questions 1 to 10.",
        "Woman: Good morning, Riverside Community Centre. How can I help?",
        "Man: Hello. I saw that you're looking for volunteers, and I'd like to register.",
        "Woman: Wonderful. I'll just take a few details. Could I have your name, please?",
        "Man: Yes, it's David Fenwick. That's F, E, N, W, I, C, K.",
        "Woman: Thank you. And your address?",
        "Man: Forty-two Marsh Road. Marsh is M, A, R, S, H.",
        "Woman: Lovely. Which day of the week would suit you best? We're quite busy on Mondays.",
        "Man: Mondays are difficult for me, I'm afraid. Thursday would be ideal.",
        "Woman: Thursday, great. Have you done any volunteering before?",
        "Man: Not exactly volunteering, but I worked in a library for three years when I was a student, so I'm used to helping the public.",
        "Woman: That's very useful. And how did you hear about us? Was it our website?",
        "Man: No, actually I saw an advertisement in the local newspaper.",
        "Woman: Ah, good. Now let me tell you about the roles we have. Our gardening group meets on Saturday mornings. We provide the tools, but volunteers need to bring their own gloves.",
        "Man: That's fine.",
        "Woman: Then there's the café. It's open all day, but we only need volunteers at lunchtimes. For that you'd need a food hygiene certificate.",
        "Man: I see. What about the reading club?",
        "Woman: The reading club is for children. It runs from four until six in the afternoon.",
        "Man: And you mentioned drivers on the website?",
        "Woman: Yes, we need drivers to take older residents to appointments. The hours are flexible, but for insurance reasons drivers must be over twenty-five.",
        "Man: That's fine, I'm thirty-four. Is there any training?",
        "Woman: Yes, everyone attends an introduction session. The next one is on the fourteenth of March.",
        "Man: Perfect. I'll put that in my diary.",
      ].join("\n"),
      groups: [
        {
          id: "lp1g1",
          type: "completion",
          layout: "form",
          instructions: "Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.",
          heading: "Volunteer Registration Form",
          template: "Name: David [[1]]\nAddress: 42 [[2]] Road\nPreferred day: [[3]]\nPrevious experience: worked in a [[4]]\nHeard about the centre from: the local [[5]]",
          blanks: [
            { id: "1", answers: ["Fenwick"] },
            { id: "2", answers: ["Marsh"] },
            { id: "3", answers: ["Thursday", "Thursdays"] },
            { id: "4", answers: ["library"] },
            { id: "5", answers: ["newspaper", "paper"] },
          ],
        },
        {
          id: "lp1g2",
          type: "completion",
          layout: "table",
          instructions: "Complete the table below. Write ONE WORD AND/OR A NUMBER for each answer.",
          template: "| Role | Time | Notes |\n| Gardening | Saturday mornings | bring your own [[6]] |\n| Café | [[7]] only | food hygiene certificate needed |\n| Reading club | 4 pm to [[8]] pm | for children |\n| Driver | flexible | must be over [[9]] |\n| Introduction session | 14th [[10]] | for all volunteers |",
          blanks: [
            { id: "6", answers: ["gloves"] },
            { id: "7", answers: ["lunchtimes", "lunchtime", "lunch times", "lunch"] },
            { id: "8", answers: ["6", "six"] },
            { id: "9", answers: ["25", "twenty-five", "twenty five"] },
            { id: "10", answers: ["March"] },
          ],
        },
      ],
    },
    {
      id: "lp2",
      title: "Part 2",
      context: "A guide is talking to visitors at a nature park.",
      transcript: [
        "Narrator: Part 2. You will hear a guide talking to a group of visitors at Greenfield Nature Park.",
        "Guide: Good morning, everyone, and welcome to Greenfield Nature Park. Before we set off, let me tell you a little about the park. Many people assume this land was once a farm, but in fact it was a quarry, where stone was dug for nearly a hundred years. When the quarry closed, the deep pit filled with water, and that's how our lake was formed.",
        "Guide: You may have noticed our new visitor centre. It doesn't have a café, I'm afraid, but it was built almost entirely from recycled materials, including old roof tiles and timber from the quarry buildings. Entry to the exhibition is free for everyone.",
        "Guide: One request: we have a lot of ducks and geese on the lake, and we ask visitors not to feed them, as bread is bad for them. Dogs are welcome on a lead, and cycling is allowed on the main paths.",
        "Guide: Now, if you look at your map, we're standing at the main entrance at the bottom. Just inside the entrance, on your right, is the picnic area, with plenty of tables.",
        "Guide: If you follow the path along the west side of the lake, you'll come to the boat hire, where you can rent rowing boats by the hour.",
        "Guide: Continue round to the north shore and, at the western end, you'll find the bird hide. It's a quiet spot, so please keep your voices down.",
        "Guide: On the east side of the lake, opposite the boat hire, is the adventure playground, which is very popular with younger visitors.",
        "Guide: And if you'd like a hot drink, the café is right at the far end of the park, beyond the woods at the top of the hill. It's a bit of a climb, but the view is worth it.",
        "Guide: Finally, a word about our activities this month. Unfortunately, the guided night walks are cancelled until the autumn, and tree climbing is only available in the summer holidays. But we are running pond dipping sessions every afternoon, and there's a photography workshop on Saturday. Kayaking will start again next year once the new jetty is built.",
      ].join("\n"),
      groups: [
        {
          id: "lp2g1",
          type: "mcq",
          instructions: "Choose the correct letter, A, B or C.",
          questions: [
            { id: "l11", text: "The land where the park is now was originally", options: ["a farm.", "a quarry.", "an airfield."], answer: "B" },
            { id: "l12", text: "What is special about the new visitor centre?", options: ["It has a café on the roof.", "It was built using recycled materials.", "It is free for children only."], answer: "B" },
            { id: "l13", text: "Visitors are asked not to", options: ["feed the birds.", "bring dogs.", "cycle on the paths."], answer: "A" },
          ],
        },
        {
          id: "lp2g2",
          type: "matching",
          variant: "map",
          instructions: "Label the map below. Write the correct letter, A–H, next to Questions 14–18.",
          optionsTitle: "Map letters",
          image: "/samples/park-map.svg",
          options: ["A", "B", "C", "D", "E", "F", "G", "H"].map((k) => ({ key: k, text: "" })),
          allowReuse: false,
          questions: [
            { id: "l14", text: "Bird hide", answer: "E" },
            { id: "l15", text: "Picnic area", answer: "B" },
            { id: "l16", text: "Adventure playground", answer: "D" },
            { id: "l17", text: "Boat hire", answer: "C" },
            { id: "l18", text: "Café", answer: "H" },
          ],
        },
        {
          id: "lp2g3",
          type: "mcq_multi",
          instructions: "Choose TWO letters, A–E.",
          text: "Which TWO activities are available at the park this month?",
          options: ["guided night walks", "pond dipping", "tree climbing", "a photography workshop", "kayaking"],
          choose: 2,
          answers: ["B", "D"],
        },
      ],
    },
    {
      id: "lp3",
      title: "Part 3",
      context: "Two students are discussing a research project with their tutor.",
      transcript: [
        "Narrator: Part 3. You will hear two students, Maya and Tom, discussing their project on city cycling with their tutor.",
        "Tutor: So, Maya, Tom, tell me why you chose cycling in the city as your topic.",
        "Maya: Well, you did suggest transport in general, and there's certainly a lot of data around. But really it's because we both cycle to campus every day, so it's something we care about.",
        "Tom: Yes, that was the main reason.",
        "Tutor: Good. How did your survey go?",
        "Tom: We got plenty of responses, over two hundred, so numbers weren't a problem. But some people found a few of the questions confusing, especially the ones about distance, so some answers were hard to use.",
        "Tutor: That happens. For the final report, I'd suggest you include a map showing the routes people use. Your literature review is a good length, and the title is fine as it is.",
        "Maya: A map. Okay, that's a good idea.",
        "Tutor: Now, your sources. What are you doing with the government statistics?",
        "Tom: They're really reliable, so they'll be our main source for the numbers.",
        "Tutor: And the newspaper articles?",
        "Maya: They're interesting, but a bit one-sided, so we'll just use them for background.",
        "Tutor: Your own survey?",
        "Tom: That's central. It'll be a main source along with the statistics.",
        "Tutor: What about the cycling club's website?",
        "Maya: We looked at it, but it's mostly advertising for their events, so we've decided not to use it at all.",
        "Tutor: And the interviews with shop owners?",
        "Tom: Only a few agreed to talk to us, so we'll use those for background too.",
        "Tutor: Sensible. And your plan from here?",
        "Maya: We've collected the data, so next we need to analyse the results. Then we'll write a draft.",
        "Tom: And after that we'd like to get feedback from you, our tutor, before we write the final report.",
        "Tutor: Of course. Send it to me whenever it's ready.",
      ].join("\n"),
      groups: [
        {
          id: "lp3g1",
          type: "mcq",
          instructions: "Choose the correct letter, A, B or C.",
          questions: [
            { id: "l21", text: "Why did the students choose cycling as their topic?", options: ["Their tutor suggested it.", "They both cycle regularly.", "A lot of data was available."], answer: "B" },
            { id: "l22", text: "What problem did they have with their survey?", options: ["Too few people responded.", "Some questions were confusing.", "It took too long to complete."], answer: "B" },
            { id: "l23", text: "What does the tutor recommend for the final report?", options: ["shortening the literature review", "including a map", "changing the title"], answer: "B" },
          ],
        },
        {
          id: "lp3g2",
          type: "matching",
          variant: "classification",
          instructions: "What do the students decide to do with each source? Choose the correct letter, A, B or C. NB You may use any letter more than once.",
          optionsTitle: "Decisions",
          options: [
            { key: "A", text: "use it as a main source" },
            { key: "B", text: "use it for background only" },
            { key: "C", text: "not use it" },
          ],
          allowReuse: true,
          questions: [
            { id: "l24", text: "government statistics", answer: "A" },
            { id: "l25", text: "newspaper articles", answer: "B" },
            { id: "l26", text: "their own survey", answer: "A" },
            { id: "l27", text: "the cycling club's website", answer: "C" },
            { id: "l28", text: "interviews with shop owners", answer: "B" },
          ],
        },
        {
          id: "lp3g3",
          type: "completion",
          layout: "flowchart",
          instructions: "Complete the flow-chart below. Write ONE WORD ONLY for each answer.",
          heading: "Project plan",
          template: "Collect the data (completed)\n[[29]] the results\nWrite a draft\nGet feedback from the [[30]]\nWrite the final report",
          blanks: [
            { id: "29", answers: ["analyse", "analyze"] },
            { id: "30", answers: ["tutor"] },
          ],
        },
      ],
    },
    {
      id: "lp4",
      title: "Part 4",
      context: "A lecturer is giving a talk about the history of glass.",
      transcript: [
        "Narrator: Part 4. You will hear part of a lecture on the history of glass.",
        "Lecturer: Today I'm going to talk about one of the most useful materials ever invented: glass. The earliest glass objects we know of were not windows or bottles but small beads, which were valued as highly as precious stones.",
        "Lecturer: Glass was made by heating sand together with soda and lime. The recipe has changed surprisingly little in thousands of years.",
        "Lecturer: A major breakthrough came around the first century BC, with the invention of glassblowing. A worker could now shape hot glass quickly by blowing air into it through a tube, and this made glass cheap enough to be used for everyday containers, such as cups and jars.",
        "Lecturer: In the Middle Ages, coloured glass became famous for its use in church windows, which told stories in pictures to people who could not read.",
        "Lecturer: In Venice, the glassmakers were ordered to move their workshops to the island of Murano. The official reason was the risk of fire, since the furnaces burned day and night in a city built largely of wood.",
        "Lecturer: The Venetians developed an exceptionally clear glass called cristallo, which was used to make high-quality mirrors that were sold across Europe.",
        "Lecturer: Moving to the modern era, the 1950s saw the invention of float glass. In this process, molten glass is poured onto a bed of melted tin, where it spreads out and forms a perfectly flat sheet. This is how almost all the glass used in buildings is made today.",
        "Lecturer: Glass also carries information. Optical fibres, which are thinner than a human hair, carry data across oceans in the form of light.",
        "Lecturer: And finally, researchers are now developing glass that can repair itself when it is scratched or cracked, which could one day be used in phone screens.",
      ].join("\n"),
      groups: [
        {
          id: "lp4g1",
          type: "completion",
          layout: "notes",
          instructions: "Complete the notes below. Write ONE WORD ONLY for each answer.",
          heading: "The History of Glass",
          template: "# Early glass\n- The earliest glass objects were small [[31]]\n- Made by heating sand with soda and [[32]]\n- Glassblowing made glass cheap enough for everyday [[33]]\n# The Middle Ages\n- Coloured glass was used in church [[34]]\n- Venetian glassmakers moved to Murano because of the risk of [[35]]\n- Clear 'cristallo' glass was used to make [[36]]\n# The modern era\n- Float glass: molten glass is poured onto melted [[37]]\n- Most glass for [[38]] is made this way\n- Optical fibres carry [[39]] as light\n- Future: glass that can [[40]] itself",
          blanks: [
            { id: "31", answers: ["beads"] },
            { id: "32", answers: ["lime"] },
            { id: "33", answers: ["containers"] },
            { id: "34", answers: ["windows"] },
            { id: "35", answers: ["fire", "fires"] },
            { id: "36", answers: ["mirrors"] },
            { id: "37", answers: ["tin"] },
            { id: "38", answers: ["buildings"] },
            { id: "39", answers: ["data", "information"] },
            { id: "40", answers: ["repair", "heal"] },
          ],
        },
      ],
    },
  ],
};

const writing: WritingContent = {
  tasks: [
    {
      id: "task1",
      title: "Writing Task 1",
      prompt:
        "The chart below shows the percentage of households in one city that recycled four types of waste in 2000, 2010 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      image: "/samples/recycling-chart.svg",
      minWords: 150,
      suggestedMinutes: 20,
    },
    {
      id: "task2",
      title: "Writing Task 2",
      prompt:
        "In many countries, more people are now working from home instead of travelling to an office.\n\nDo the advantages of this trend outweigh the disadvantages?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      minWords: 250,
      suggestedMinutes: 40,
    },
  ],
};

export const SAMPLE_TESTS: SampleTest[] = [
  { title: "Academic Listening: Sample Test 1", module: "listening", variant: "academic", description: "Full 4-part listening test with 40 questions. Original Lexicon content.", durationMinutes: 30, content: listening },
  { title: "Academic Reading: Sample Test 1", module: "reading", variant: "academic", description: "Full 3-passage reading test with 40 questions. Original Lexicon content.", durationMinutes: 60, content: reading },
  { title: "Academic Writing: Sample Test 1", module: "writing", variant: "academic", description: "Task 1 bar chart and Task 2 opinion essay.", durationMinutes: 60, content: writing },
];

export const SAMPLE_MOCK = {
  title: "Lexicon Academic Mock Test 1",
  description: "A complete computer-delivered Academic mock: Listening, Reading and Writing.",
  variant: "academic" as const,
};
