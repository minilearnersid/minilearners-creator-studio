import { useState } from 'react';
import StorybookWorkflow from '../StorybookWorkflow.jsx';
import WorksheetPackageReview from './WorksheetPackageReview.jsx';
import {
  Sprout, LayoutDashboard, BookOpen, PencilRuler, FolderOpen, Settings,
  Sparkles, ArrowRight, Clock3, WandSparkles, Copy, Check, Menu, X,
  ChevronRight, FileText, Palette, GraduationCap, Heart, Lightbulb
} from 'lucide-react';

const initialProjects = [
  { title: 'Finnie and the Missing Butterfly', type: 'Storybook', date: 'Recent project', color: 'peach' },
  { title: 'Animal Counting: 1–10', type: 'Worksheet', date: 'Sample project', color: 'sage' },
];

function buildStorybookPrompt(f) {
  const pages = f.pages.replace(' story pages', '');
  return `You are an expert children's picture-book author, early-years learning designer, art director and print-production specialist. Create a coherent, production-ready picture book using the complete brief below. Follow the selected specifications precisely. If a detail is missing, make a thoughtful age-appropriate choice and identify it as an assumption rather than silently changing supplied details.\n\nPROJECT BRIEF\nWorking title: ${f.title || '[Propose an original title]'}\nTarget age: ${f.age}\nStory length: ${pages} interior story pages, plus a separate cover (do not count the cover as a story page)\nTheme / genre: ${f.theme || '[Develop a suitable theme]'}\nMain character: ${f.character || '[Create a memorable protagonist]'}\nSupporting characters: ${f.supportingCharacters || '[Add only if the story needs them]'}\nSetting / world: ${f.setting || '[Create a vivid, coherent setting]'}\nMain problem / adventure: ${f.conflict || '[Create a simple, age-appropriate story problem]'}\nMoral / learning message: ${f.lesson || '[Choose a meaningful, non-preachy lesson]'}\nDesired ending: ${f.ending}\nBook format: ${f.storyFormat}\nNarration: ${f.narration}\nPlot structure: ${f.plot}\nEmotional tone: ${f.tone}\nVocabulary: ${f.vocabulary}\nReading experience: ${f.readingLevel}\nDialogue: ${f.dialogue}\n\nCHARACTER DESIGN AND CONTINUITY\nPhysical appearance: ${f.appearance || '[Define precise, repeatable physical traits]'}\nPersonality: ${f.personality || '[Define 3–5 consistent traits]'}\nClothing / accessories: ${f.clothing || '[Specify fixed clothing or state none]'}\nDistinctive features: ${f.distinctive || '[Specify memorable identifying details]'}\nRelationships: ${f.relationships || '[Establish clear relationships]'}\nConsistency level: ${f.consistency}\nCreate a master Character Bible with fixed species, age impression, proportions, face, eyes, fur/skin/hair colors, markings, clothing, accessories, silhouette, personality and mannerisms. Repeat the relevant fixed traits in every illustration prompt. Do not change a character's design, scale, clothing, markings or accessories between pages unless the manuscript explicitly describes a permanent change.\n\nBOOK AND PRINT SPECIFICATIONS\nTrim size: ${f.bookSize === 'Custom size (describe below)' ? (f.customSize || 'Custom dimensions not specified') : f.bookSize}\nOrientation: ${f.orientation}\nBleed: ${f.bleed}\nSafe margin: ${f.safeMargin}\nText placement: ${f.textPlacement}\nIllustration layout: ${f.illustrationPlacement}\nPage numbering: ${f.pageNumbering}\nPage number position: ${f.pageNumberPosition}\nReserved footer space: ${f.footerSpace}\nTreat the cover as a separate design, not one of the numbered story pages. ${f.pageNumbering.startsWith('Manual') ? `Reserve a clean, uncluttered footer zone (${f.footerSpace.toLowerCase()}) at ${f.pageNumberPosition.toLowerCase()} on every interior story page. Keep characters, important objects, text and focal action out of this reserved zone. Do not draw a page number, placeholder number, numeral, label or decorative mark in the zone.` : f.pageNumbering.startsWith('Automatic') ? 'Add page numbers later during final page layout/export, never inside generated illustrations. Keep a clear, consistent footer area on every interior story page.' : 'Do not include page numbers. No dedicated page-number footer is required.'} Keep all essential content inside the safe margin. Bleed and safe margins are production instructions and must be applied in final page layout/export, not merely assumed to be present in an image prompt.\n\nILLUSTRATION ART DIRECTION\nStyle: ${f.illustrationStyle}${f.customStyle ? `; additional direction: ${f.customStyle}` : ''}\nColor palette: ${f.palette}\nLighting / atmosphere: ${f.lighting}\nBackground detail: ${f.backgroundDetail}\nComposition: ${f.composition}\nNegative prompt: ${f.negativePrompt}\nUse one cohesive art direction across the cover and every story page. Vary camera distance and composition purposefully while maintaining the same visual world. Give characters expressive, readable emotions and child-friendly proportions. No unrequested text, letters, words, captions, speech bubbles, logos, watermarks, signatures or page numbers inside illustrations. If text is required in the book, provide it separately as manuscript copy, never as part of the image prompt.\n\nREQUIRED PRODUCTION PACKAGE\n1. TITLE OPTIONS AND CONCEPT\n   - Provide three distinct, age-appropriate title options.\n   - Recommend one title and explain briefly why it fits.\n   - Write a concise story concept / synopsis and identify the central emotional promise.\n2. STORY ARCHITECTURE\n   - Outline the opening, inciting moment, development, climax, resolution and emotional arc.\n   - Ensure the problem is understandable and solvable for the target age.\n3. CHARACTER BIBLE\n   - Provide a master visual description and personality profile for every recurring character.\n   - Include a concise character-lock paragraph to paste into every image-generation session.\n4. COMPLETE MANUSCRIPT\n   - Write exactly ${pages} numbered interior story pages.\n   - For each page provide: page purpose, exact final read-aloud text, and optional art-only notes.\n   - Keep sentence length, vocabulary, rhythm and emotional intensity suitable for ${f.age}.\n   - Create a clear page-turn reason and avoid repetitive scenes or abrupt transitions.\n   - The manuscript text must be the single source of truth for all later storyboard and illustration sections.\n5. PAGE-BY-PAGE STORYBOARD\n   - For every story page, repeat the exact manuscript text verbatim.\n   - Describe setting, characters present, action, emotion, composition, camera angle / distance, foreground, background and focal point.\n   - Specify where the text area and reserved page-number footer must remain clear.\n6. COVER ART DIRECTION AND PROMPT\n   - Create a separate cover concept and a detailed standalone illustration prompt.\n   - Include title placement guidance separately, but instruct the image model not to render any text.\n   - Do not count the cover as an interior story page.\n7. INDIVIDUAL ILLUSTRATION PROMPTS\n   - Provide exactly one independent, detailed prompt for each of the ${pages} story pages.\n   - Each prompt must restate the relevant character-lock details and describe only the scene for that page.\n   - Keep all visual details consistent with the Character Bible and storyboard.\n   - Include the selected art style, palette, lighting, composition, trim/orientation guidance, text-safe area and footer exclusion zone.\n   - No unrequested text or page numbers inside artwork.\n8. CONTINUITY AND QUALITY-CONTROL CHECKLIST\n   - Check character appearance, clothing, accessories, setting geography, time progression, props, emotional continuity, page-turn flow and story resolution.\n   - Check age suitability, grammar, spelling, readability, factual accuracy where relevant, and that the moral emerges naturally rather than through lecturing.\n   - Verify that every storyboard page matches its manuscript text exactly and every illustration prompt depicts the correct page.\n   - Verify cover is separate, page count is exact, and manual footer space is reserved on interior pages only.\n\nFINAL QUALITY RULES\n- Do not add extra story pages or silently change the requested page count.\n- Do not introduce a new character or important prop without a story reason.\n- Do not contradict the supplied brief.\n- Do not place unrequested text inside illustrations.\n- Make the output practical for a creator to take into illustration, layout and print production.\n- Use clear headings and consistent page labels throughout.`;
}


const worksheetPromptLibrary = [
  { id: 'animal-counting', category: 'Counting & Numbers', title: 'My First Animal Counting Worksheet', age: '3–5 years', subject: 'Farm animals, numbers 1–10', activity: 'Counting', objective: 'Recognize numbers 1–10 and match each number to a quantity', difficulty: 'Beginner', pages: '2 pages', paper: 'A4 portrait' },
  { id: 'alphabet-tracing', category: 'Alphabet & Literacy', title: 'My First Letter Tracing Pack', age: '3–5 years', subject: 'Uppercase letters A–E', activity: 'Tracing', objective: 'Recognize and trace uppercase letters A–E', difficulty: 'Beginner', pages: '5 pages', paper: 'A4 portrait' },
  { id: 'dinosaur-match', category: 'Matching & Puzzles', title: 'Dinosaur Matching Fun', age: '3–5 years', subject: 'Dinosaurs, visual recognition and matching', activity: 'Matching', objective: 'Match identical dinosaur pictures and notice visual details', difficulty: 'Beginner', pages: '2 pages', paper: 'A4 portrait' },
  { id: 'shape-colour', category: 'Shapes & Colours', title: 'Shapes and Colours Around Us', age: '3–5 years', subject: 'Basic shapes and primary colours', activity: 'Coloring', objective: 'Identify circles, squares, triangles and their colours', difficulty: 'Beginner', pages: '3 pages', paper: 'A4 portrait' },
  { id: 'fine-motor', category: 'Fine Motor Skills', title: 'Little Hands Practice Pack', age: '3–5 years', subject: 'Pre-writing lines and pencil control', activity: 'Tracing', objective: 'Develop pencil control by tracing straight, curved and zigzag lines', difficulty: 'Beginner', pages: '4 pages', paper: 'A4 portrait' },
  { id: 'life-cycle', category: 'Science & Nature', title: 'From Caterpillar to Butterfly', age: '5–7 years', subject: 'Butterfly life cycle', activity: 'Matching', objective: 'Sequence and identify the four stages of a butterfly life cycle', difficulty: 'Intermediate', pages: '3 pages', paper: 'A4 portrait' },
  { id: 'bible-kindness', category: 'Bible Learning', title: 'The Good Samaritan: Kindness Activities', age: '5–7 years', subject: 'Bible story, kindness and helping others', activity: 'Mixed activity pack', objective: 'Recall key events and identify kind actions', difficulty: 'Beginner', pages: '4 pages', paper: 'A4 portrait' },
  { id: 'seasonal', category: 'Seasonal Activities', title: 'A Little Christmas Activity Pack', age: '3–5 years', subject: 'Christmas, shapes, counting and patterns', activity: 'Mixed activity pack', objective: 'Practice early counting, visual matching and pattern recognition', difficulty: 'Beginner', pages: '5 pages', paper: 'A4 portrait' },
];

function buildWorksheetPrompt(f) {
  return `You are an experienced early-years educator, curriculum designer and professional printable worksheet designer. Create a complete, accurate and production-ready worksheet package from the brief below. Follow every supplied setting. If a detail is missing, make a sensible age-appropriate choice and clearly identify it as an assumption.

WORKSHEET PROJECT BRIEF
Working title: ${f.title || '[Suggest a suitable title]'}
Target age: ${f.age === 'Custom age range' ? (f.customAgeRange || 'Custom age range not specified') : f.age}
Subject area: ${f.subjectCategory === 'Custom Subject' ? (f.customSubjectCategory || 'Custom subject not specified') : (f.subjectCategory || 'Not specified')}\nSpecific topic / skill: ${f.subject || '[Enter a topic or skill]'}
Illustration theme: ${f.worksheetTheme === 'Custom theme' ? (f.customWorksheetTheme || 'Custom theme not specified') : (f.worksheetTheme || 'No specific theme selected; choose a restrained visual direction appropriate to the learning topic')}
Illustration / visual style: ${f.worksheetIllustrationStyle || 'Cute clean cartoon'}
Colour palette: ${f.worksheetColourPalette === 'Custom colours' ? (f.customWorksheetColours || 'Custom palette not specified') : (f.worksheetColourPalette || 'Automatic Palette')}
Decoration level: ${f.worksheetDecorationLevel || 'Balanced, attractive but uncluttered'}
Worksheet language: ${f.worksheetLanguage || 'English'}
Custom language (if selected): ${f.customWorksheetLanguage || 'Not applicable'}
Activity format: ${f.activity === 'Custom activity format' ? (f.customActivity || 'Custom activity format not specified') : f.activity}\n${f.activity === 'Cut and paste' ? `
MANDATORY CUT-AND-PASTE ACTIVITY VARIETY RULES
- Create a genuinely varied hands-on activity pack. Do not default to a collection made mostly or entirely of matching and sorting pages.
- Select and combine suitable activity families from: building/assembly (put separate components together to make an object, character or creature); decorating (add toppings, accessories, patterns or details); constructing scenes or objects; completing missing parts; matching; sorting/classifying; sequencing/ordering; and open-ended creative design.
- Make building, assembly, decorating and construction prominent whenever they fit the theme and learning objective. Matching is only one possible activity type and must not dominate the pack.
- Vary the activity format from page to page. For a 10-page pack, aim for a balanced mix such as 3–4 build/decorate/construct activities, 2–3 complete/match/sort/sequence activities, and 1–2 open-ended creative activities, adapting the exact mix to the theme, age, learning objective and page count. Do not force an unsuitable activity merely to meet a quota.
- Every cut-and-paste page must contain actual, specifically described cut-out pieces, clearly marked cutting boundaries, suitable blank placement or assembly areas, and concise child-friendly instructions explaining what to do with the pieces.
- For assembly/building pages, specify every component and its quantity (for example head, body, legs, tail, toppings, layers, decorations or accessories), explain how the pieces fit together, and provide a clear assembly guide, faint placement guide or open construction area as appropriate. Do not reduce a building activity to matching a complete picture.
- For decorating pages, provide a base object plus a varied set of separate decorations that children choose and attach.
- For scene-construction pages, provide a scene or background with distinct placement zones and separate movable pieces. State the intended placement logic where there is a correct answer; allow creative placement where the task is open-ended.
- For missing-part activities, show the incomplete object and provide the exact missing pieces as cut-outs.
- For matching, sorting and sequencing pages, include all actual picture cards and empty response/placement areas. Matching partners must be visually exact where identical matching is required.
- For open-ended creative pages, provide compatible mix-and-match components, a generous creation area and space to name or describe the creation when age-appropriate. State that answers may vary.
- Ensure the activity sequence progresses from guided assembly or construction toward more independent choices and creative design when appropriate.
- In Stage 2, explicitly identify the different activity families used and explain the progression. In Stage 3, specify exact pieces, quantities, labels, placement areas and instructions for every page. In Stage 4, create a complete standalone printable page prompt for every page, showing all cut-out pieces and the working/assembly area together. In Stage 5, provide answers for closed tasks and state that creative answers may vary. In Stage 6, verify activity variety, piece counts, cutting guides, placement areas and assembly logic page by page.
` : ''}
Learning objective: ${f.objective || '[Define a clear, measurable learning objective]'}
Difficulty: ${f.difficulty}
Interior worksheet pages: ${f.worksheetPages === 'Custom number' ? (f.worksheetCustomPages || 'Custom number not specified') : (f.worksheetPages || 'Automatic')}
Separate cover page: ${f.worksheetIncludeCover ? 'Yes, include one separate cover page in addition to the interior worksheet pages' : 'No'}
Total designed pages: ${f.worksheetPages === 'Custom number' && f.worksheetCustomPages ? Number(f.worksheetCustomPages) + (f.worksheetIncludeCover ? 1 : 0) : (f.worksheetPages === 'Automatic' ? 'Determine an appropriate number' : parseInt(f.worksheetPages, 10) + (f.worksheetIncludeCover ? 1 : 0))}
Paper size: ${f.paperSize || 'A4 portrait'}
Visual theme / art direction: ${f.worksheetStyle || 'Cheerful, child-friendly and uncluttered'}

MANDATORY SUBJECT, AGE AND FORMAT ALIGNMENT RULES
- Treat Subject, Topic / specific skill, Target age and Activity format as separate inputs. Use all four together when designing the package.\n- Calibrate vocabulary, instructions, question complexity, number size, reasoning, expected independence, writing space and visual density to the selected age range. Do not use preschool-style tasks for older learners unless explicitly requested.\n- For Mathematics, select mathematically appropriate content for the stated age and topic. Show every question clearly, provide one unambiguous correct answer for closed questions, and independently verify calculations, worked examples and the answer key.\n- For older learners, use age-appropriate mathematical notation and meaningful practice, including multi-step reasoning where suitable. Do not add decorative preschool imagery that distracts from academic work.\n- Treat a custom subject, topic or activity format as an explicit creator instruction. Ask the generated package to define a suitable structure rather than silently reverting to a default activity.\n\nMANDATORY LANGUAGE RULES\n- Write all student-facing titles, instructions, labels, questions, answer choices, teacher notes and cover wording in the selected worksheet language.
- Keep the learning content, meaning, quantities, answers and difficulty unchanged when changing language.
- Use natural, age-appropriate wording for the selected language, not awkward word-for-word translations.
- For a bilingual worksheet, show both selected languages clearly and consistently without overcrowding the page. Keep each instruction concise and place the second-language version directly below or beside the first.
- Keep proper names, numerals and letter-learning targets accurate. Do not translate the target letters being taught.
- If a custom language is supplied, use that language throughout and clearly flag any wording that needs native-speaker review.

MANDATORY COLOUR PALETTE RULES
- Apply the selected colour palette consistently across the cover and all interior pages in this worksheet collection.
- Automatic Palette: choose a harmonious palette that complements the illustration theme and visual style; do not default to MiniLearners brand colours unless they suit the selected theme.
- Pastel Rainbow: use soft, balanced pink, blue, lavender, yellow and mint accents.
- Bright & Playful: use vivid, cheerful colours while preserving strong readability and avoiding visual overload.
- Soft Earthy: use terracotta, mustard, warm beige and olive tones.
- Ocean Colours: use aqua, turquoise, coral and blue tones.
- Monochrome: use black, white and grey, with clear contrast and ink-friendly fills.
- Custom Colours: follow the creator's supplied colour names or hex values consistently.
- Keep tracing paths, writing areas, answer spaces and essential text high-contrast and easy to see. Colour must never reduce task clarity.
- Do not force one accent colour onto every worksheet element; use a balanced palette with clear visual hierarchy.

MANDATORY ILLUSTRATION STYLE AND PAGE DECORATION RULES
- Apply the selected illustration / visual style consistently across the cover and all interior pages.
- Follow the selected decoration level. Attractive does not mean crowded: keep the learning task visually dominant.
- Use decorative characters, motifs and accents sparingly and place them outside tracing paths, writing areas, matching lines, answer spaces and other working areas.
- Preserve generous white space, clear visual hierarchy, readable text and adequate response areas.
- Do not add decorative objects that could be mistaken for answers or countable items.
- Keep illustration detail and contrast appropriate for the selected activity. For tracing and handwriting, never place textures or artwork behind the letter paths.
- If the selected style is minimalist, use only small purposeful accents. If the selected style is more illustrative, keep the main worksheet task clear and uncluttered.

MANDATORY ILLUSTRATION THEME RULES
- Apply the selected illustration theme consistently across the cover and all interior pages.
- Use theme-related characters, objects, small illustrations and visual accents that are appropriate to the learning subject and selected age.
- The theme must support the learning experience without changing the learning objective, activity type, exact questions or correct answers.
- Keep decorative theme elements away from tracing paths, writing areas, matching lines, answer spaces and other working areas.
- Do not add extra objects that could be mistaken for worksheet answers or countable items.
- If no theme is selected, use a clean, neutral visual style appropriate to the subject.
- If a custom theme is selected, follow the user's custom theme description consistently.

MANDATORY AGE-RANGE AND DIFFICULTY VALIDATION
Apply this rule to EVERY activity type in this project, not only counting or mathematics. Before writing the worksheet content, determine the actual developmental demands of the selected activity and whether they are appropriate for the full target age range.
- Do not make the whole product artificially easy simply because the age range includes younger children.
- The core activity must provide a meaningful, achievable challenge for the intended age range and must genuinely practise the stated learning objective.
- For broad age ranges, design a suitable core activity and use optional support for children who need it and optional extensions for children who are ready. Do not default every page to the lowest possible skill level.
- Match vocabulary, instruction length, number of steps, choices, visual discrimination, memory demands, reasoning, fine-motor demands, reading/writing expectations and task duration to the selected age and activity type.
- Do not assume children can read, write, count, trace, cut, classify, sequence or perform other skills unless those skills are appropriate prerequisites or are taught/scaffolded within the package.
- Beginner means an accessible introduction to the intended skill, not a trivial task substantially below the selected age. Intermediate and Advanced must increase meaningful cognitive or skill demands without relying on clutter, tiny illustrations, confusing layouts or excessive item counts.
- Progress difficulty gradually across pages. The first activity should still be worthwhile for the target age; do not spend a full page on overly obvious or developmentally trivial practice unless explicitly requested.
- If the target age spans different readiness levels, clearly distinguish core tasks, optional support and optional challenge.
- Before finalising, revise any page that is clearly too easy, too difficult or dependent on unintroduced skills.

REQUIRED SIX-STAGE WORKSHEET PRODUCTION PACKAGE

STAGE 1: WORKSHEET CONCEPT
- Provide three suitable worksheet title options and recommend one.
- Summarise the concept, theme, target age, learning objective and expected learning outcome.
- State the activity type and the skills children will practice.
- Explain briefly why the activity is appropriate for the selected age.

STAGE 2: LEARNING ARCHITECTURE
- Break the learning objective into clear, age-appropriate skills.
- Define the activity sequence and progression.
- Set the difficulty and any prerequisite skills.
- Ensure the number of activities and cognitive demands are suitable for the target age.
- Avoid unnecessary complexity, excessive instructions or tasks requiring skills beyond the selected age.
- Explicitly evaluate whether the core task is meaningfully challenging for the selected age range; reject activities that are substantially below the expected level, even if labelled Beginner.
- Apply age-appropriate validation to every activity type, including matching, counting, tracing, handwriting, colouring, cutting, puzzles, patterns, sorting, sequencing, literacy, science, creative tasks and mixed-activity packs.
- For broad age ranges, provide an age-appropriate core activity plus optional scaffolding and extension rather than making every page suitable only for the youngest child.

STAGE 3: COMPLETE WORKSHEET CONTENT
- Write the exact student-facing title, instructions, questions, labels, tracing content and tasks.
- Organise the content page by page.
- Specify the exact number of items, objects, choices or responses required for every activity.
- Ensure every task has a clear, unambiguous correct answer where an answer is expected.
- Do not use placeholder tasks such as “add some animals” or “draw a few shapes”. Supply the actual content.
- Keep instructions short, concrete and understandable for the target age.
- Do not claim that dotted tracing artwork or illustrations have been created. Describe exactly what must be drawn or typeset.

STAGE 4: PAGE-BY-PAGE LAYOUT AND DESIGN
- Give a separate layout plan for every page.
- Specify the placement of headings, instructions, activity elements, illustrations, response areas and page numbers if needed.
- Include generous writing, colouring, cutting or tracing space appropriate to this activity.
- Specify illustration subjects and exact quantities wherever counting is involved.
- Include paper size, orientation, safe margins and print-friendly background guidance.
- Keep important content away from trim edges and avoid overcrowded pages.
- IMPORTANT: The page-generation prompts must create COMPLETE, FINISHED, STANDALONE WORKSHEET PAGES, not isolated illustrations, clipart, character assets or illustration-only scenes.
- Provide one self-contained complete-page generation prompt for every interior worksheet page. Label each prompt exactly as 'Page 1: [page title]', 'Page 2: [page title]' and so on.
- Each complete-page prompt must instruct the image generator to render the entire printable worksheet page in the requested paper size and orientation, including the exact student-facing title, exact instruction text, all numbered/lettered activity labels, every required illustration, the correct shuffled arrangement, and all response areas.
- For matching activities, include both columns and every matching picture directly in the finished page. Leave the space between corresponding columns clear for children to draw their own matching lines. Do not draw connecting lines, arrows or answer indicators.
- For tracing activities, include the actual dotted tracing paths and adequate practice space in the finished page. For colouring activities, include the actual outlined images. For cut-and-paste activities, include the actual cut-out pieces and clearly marked cutting areas. Adapt the complete-page prompt to the selected activity type.
- Repeat exact worksheet wording and content from Stage 3. Do not paraphrase, omit, invent or change questions, labels, numbering, answer choices or quantities.
- Require a clean, print-friendly background, legible child-friendly typography, consistent illustration style, safe margins, high contrast, and a balanced uncluttered layout. All text must be correctly spelled and readable. Do not add extra text, logos, watermarks or decorative labels.
- Matching partners must look exactly identical in the same page, including pose, colours, proportions and markings. Specify the exact shuffled order from Stage 3. Never let the image generator improvise or substitute dinosaurs, objects or answer choices.
- If a separate cover page is selected, create a dedicated 'Cover: [title]' section and one standalone COMPLETE COVER generation prompt. The cover is additional to the requested interior page count and must not be counted as an activity page.
- COVER DESIGN RULES: Design a simple, attractive front cover, not an inventory of worksheet contents. Use only 3–5 representative characters or objects from the theme. Select a small visually appealing variety. Never reproduce every animal, object, activity, item quantity or learning example from the interior pages. Do not arrange subjects in numbered groups, counting grids, matching rows or catalogues. Create one cohesive scene with a clear visual focal point. Reserve uncluttered space in the upper area for the title and in the lower area for the subtitle and age label. The cover should look like a professionally illustrated children's workbook cover, not an interior activity page.
- The cover prompt must be independent of the interior worksheet prompts. Do not copy interior activity quantities or layouts into the cover prompt.
- Create ONE complete, finished front-cover design that combines the artwork and typography in the same image. Do not produce a text-free illustration as the default and do not request a separate typography-finishing deliverable.
- Include the exact approved worksheet title, one short appealing subtitle that accurately describes the activity, and the target age label formatted as 'Ages [minimum]–[maximum]' directly inside the cover image prompt. Use the working title from the project brief unless Stage 1 explicitly recommends and approves a different title; keep the chosen title consistent everywhere.
- Give precise typography direction inside the cover prompt: placement, font characteristics, clear size hierarchy, alignment, text colours with strong contrast, and visual balance. Reserve uncluttered space in the upper area for the title and in the lower area for the subtitle and age label. Keep all text readable and do not cover faces or important parts of the main illustration.
- Render the wording accurately and spell every text element exactly as supplied. Do not add extra words, decorative lettering, labels, banners, logos or watermarks. If the image model cannot reliably render text, identify that limitation in the quality-control notes and provide the exact wording and layout as a fallback, but still make the complete integrated cover the primary deliverable.
- In Stage 4, put the complete cover prompt under its own clearly labelled heading, exactly 'Cover: [title]'. The prompt must describe both artwork and typography as one finished composition.
- In Stage 4, put each complete interior page-generation prompt under its own clearly labelled heading, exactly 'Page [number]: [page title]'. Each prompt must describe the complete finished worksheet page, not just the illustrations.
- Keep every prompt self-contained and copyable as one block. Do not mix layout notes, teacher notes, answer keys or copy-button instructions into the prompt itself.

STAGE 5: ANSWER KEY AND TEACHER NOTES
- Provide a complete answer key for every activity that has a correct answer.
- Match answer labels and numbering exactly to the worksheet content.
- For open-ended creative activities, state that answers may vary.
- Include concise teacher or parent guidance only where it helps the activity.

STAGE 6: FINAL QUALITY CONTROL
- Verify age suitability, spelling, grammar, clarity and learning-objective alignment.
- Conduct an explicit developmental difficulty audit for EVERY activity type and every page. Check actual cognitive demands, prerequisites, vocabulary, instruction length, number of steps and choices, visual discrimination, reasoning, fine-motor demands, and expected independence.
- Reject pages that are substantially too easy or too difficult for the selected age range. Do not treat a Beginner label as permission to create trivial activities.
- For broad age ranges, verify that the core activity is meaningful for the range and that optional support and extension are clearly identified where useful.
- Check every count, sequence, question, answer and illustration quantity.
- Check that all answer-key entries match the actual worksheet tasks.
- Check the exact number of interior pages separately from any optional cover page. Verify the cover is additional and is not counted as an activity page. Check page size, margins, writing space and print readability.
- Verify that Stage 4 includes one complete-page generation prompt for every interior page and, when selected, one complete integrated cover prompt. Each interior prompt must include the actual page content, text, illustrations, labels, layout and response areas. The cover prompt must include artwork, exact title, subtitle and age label together. Do not treat illustration-only prompts or separate typography notes as complete deliverables.
- Identify any assumptions or items that need a human review before publication.
- End with a concise pass / needs-review checklist. Never mark a check as passed unless it has actually been verified.

GLOBAL QUALITY RULES
- Produce actual worksheet content, not merely a description of a worksheet.
- Never invent ambiguous answers or inconsistent quantities.
- Keep the visual direction cohesive across all pages.
- Use developmentally appropriate activities and simple language.
- Apply age-range and developmental difficulty validation universally across all worksheet activity types, not only counting or mathematics.
- Never confuse Beginner with trivial or below-age work. The task must meaningfully practise the selected learning objective while remaining achievable for the intended age.
- For broad age ranges, balance the core task with optional support and extension instead of making every page artificially easy.
- Keep the final package organised under the six stage headings above.
- Do not claim that a finished PDF or illustrated worksheet file exists. This deliverable is the complete content and production specification for creating it. Stage 4 prompts must be ready to generate complete finished page images, not individual illustration assets.
- When a separate cover is requested, keep its artwork simple and selective: 3–5 representative theme elements maximum, never every interior character or quantity. Make the complete cover, including title, subtitle and age label, one integrated design.`;
}

function App() {
  const [page, setPage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mode, setMode] = useState('prompt');
  const [generated, setGenerated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [randomIdea, setRandomIdea] = useState(null);
  const [selectedLibraryIdea, setSelectedLibraryIdea] = useState('');
  const [projects] = useState(initialProjects);
  const [settingsSection, setSettingsSection] = useState('account');
  const [preferences, setPreferences] = useState({
    appLanguage: 'English', country: 'Indonesia', timezone: 'Asia/Jakarta',
    dateFormat: 'DD/MM/YYYY', numberFormat: '1,234.56',
    appearance: 'System', density: 'Comfortable', sidebar: 'Expanded', reducedMotion: false,
    storyPaper: '20 × 20 cm square', worksheetPaper: 'A4 portrait',
    orientation: 'Portrait', visualStyle: 'Automatic', palette: 'Automatic',
    creationLanguage: 'English', aiProvider: 'No preference'
  });
  const updatePreference = (key, value) => setPreferences(current => ({ ...current, [key]: value }));
  const [form, setForm] = useState({
    title: '', age: '3–5 years', theme: '', character: '', lesson: '', pages: '10 story pages',
    supportingCharacters: '', setting: '', conflict: '', ending: 'Hopeful and heartwarming',
    storyFormat: 'Standalone story', narration: 'Third-person narrator', plot: 'Problem-solving adventure',
    tone: 'Warm and heartwarming', vocabulary: 'Simple, familiar vocabulary', readingLevel: 'Read-aloud', dialogue: 'Balanced narration and dialogue',
    appearance: '', personality: '', clothing: '', distinctive: '', relationships: '',
    bookSize: '20 × 20 cm square', customSize: '', orientation: 'Square', textPlacement: 'Text below illustration', illustrationPlacement: 'One full-page illustration per story page',
    bleed: '3 mm', safeMargin: '10 mm', pageNumbering: 'Manual (leave blank space)', pageNumberPosition: 'Bottom center', footerSpace: 'Small',
    illustrationStyle: 'Soft watercolor', palette: 'Warm natural woodland palette', lighting: 'Soft, gentle natural lighting', consistency: 'Character locked', backgroundDetail: 'Moderate detail, uncluttered', composition: 'Clear focal point with child-friendly framing', customStyle: '', negativePrompt: 'No extra characters, no inconsistent clothing, no distorted anatomy, no watermarks, no logos, no unrequested lettering or text.',
    subject: '', subjectCategory: 'Early Learning', customSubjectCategory: '', customActivity: '', customAgeRange: '', worksheetTheme: '', customWorksheetTheme: '', worksheetIllustrationStyle: 'Cute clean cartoon', worksheetColourPalette: 'Automatic Palette', customWorksheetColours: '', worksheetDecorationLevel: 'Balanced, attractive but uncluttered', worksheetLanguage: 'English', customWorksheetLanguage: '', activity: 'Tracing', objective: '', difficulty: 'Beginner', worksheetPages: 'Automatic', worksheetCustomPages: '', worksheetIncludeCover: false, paperSize: 'A4 portrait', worksheetStyle: 'Cheerful, child-friendly and uncluttered'
  });

  const isStory = page === 'storybook';
  const studioTitle = isStory ? 'Storybook Studio' : 'Worksheet Studio';
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }));
  const openStudio = (which) => { setPage(which); setMode('prompt'); setGenerated(false); setMobileOpen(false); };
  const go = (destination) => { setPage(destination); setMobileOpen(false); };
  const useWorksheetIdea = (idea) => {
    setSelectedLibraryIdea(idea.id);
    setForm(current => ({ ...current, title: idea.title, age: idea.age, subject: idea.subject, activity: idea.activity, objective: idea.objective, difficulty: idea.difficulty, worksheetPages: idea.pages, paperSize: idea.paper }));
    setRandomIdea(idea);
    setGenerated(false);
  };
  const suggestRandomWorksheetIdea = () => {
    const available = worksheetPromptLibrary.filter(idea => idea.id !== randomIdea?.id);
    const next = available[Math.floor(Math.random() * available.length)];
    setRandomIdea(next);
  };

  const promptText = isStory
    ? buildStorybookPrompt(form)
    : buildWorksheetPrompt(form);

  const generatePrompt = () => { setGenerated(true); setCopied(false); };
  const copyPrompt = async () => {
    try { await navigator.clipboard.writeText(promptText); setCopied(true); }
    catch { setCopied(false); window.alert('Please select and copy the prompt manually.'); }
  };

  const Sidebar = () => (
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand-lockup">
        <div className="brand-mark"><Sprout size={23} /></div>
        <div><div className="brand-name">MiniLearners</div><div className="brand-sub">CREATOR STUDIO</div></div>
        <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19}/></button>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <button className={`nav-item ${page === 'dashboard' ? 'active' : ''}`} onClick={() => go('dashboard')}><LayoutDashboard size={18}/> Dashboard</button>
      <div className="nav-label nav-label-spaced">CREATE</div>
      <button className={`nav-item ${page === 'storybook' ? 'active' : ''}`} onClick={() => openStudio('storybook')}><BookOpen size={18}/> Storybook Studio</button>
      <button className={`nav-item ${page === 'worksheet' ? 'active' : ''}`} onClick={() => openStudio('worksheet')}><PencilRuler size={18}/> Worksheet Studio</button>
      <button className={`nav-item ${page === 'projects' ? 'active' : ''}`} onClick={() => go('projects')}><FolderOpen size={18}/> My Projects</button>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><Lightbulb size={17}/></div><strong>A little inspiration</strong><p>Small ideas can grow into wonderful learning adventures.</p></div>
        <button className="nav-item" onClick={() => go('settings')}><Settings size={18}/> Settings</button>
        <div className="profile-row"><div className="avatar">ML</div><div><strong>Guest Creator</strong><span>Exploring the studio</span></div><span className="guest-pill">GUEST</span></div>
      </div>
    </aside>
  );

  const Header = () => (
    <header className="topbar"><button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu/></button><div className="breadcrumb">MiniLearners <ChevronRight size={14}/> <span>{page === 'dashboard' ? 'Dashboard' : page === 'projects' ? 'My Projects' : page === 'settings' ? 'Settings' : studioTitle}</span></div><div className="topbar-right"><span className="guest-label">Guest workspace</span><div className="avatar small">ML</div></div></header>
  );

  const Dashboard = () => (
    <>
      <section className="welcome-banner">
        <div className="welcome-copy"><div className="eyebrow"><Sparkles size={14}/> YOUR CREATIVE SPACE</div><h1>Big ideas start<br/>with little learners.</h1><p>Turn your imagination into meaningful stories and playful learning activities.</p><button className="primary-btn" onClick={() => openStudio('storybook')}>Start creating <ArrowRight size={16}/></button></div>
        <div className="welcome-art"><div className="art-sun"/><div className="art-book"><BookOpen size={78} strokeWidth={1.15}/><span>Imagine<br/>& learn</span></div><div className="art-spark spark-one">✳</div><div className="art-spark spark-two">✦</div><div className="art-leaf">✿</div></div>
      </section>
      <div className="section-heading"><div><div className="eyebrow muted">CHOOSE YOUR CREATIVE TOOL</div><h2>What shall we make today?</h2></div></div>
      <div className="studio-grid">
        <button className="studio-card story-card" onClick={() => openStudio('storybook')}><div className="card-illustration story-illustration"><div className="mini-book"><span>Once upon<br/>a time...</span><BookOpen size={39}/></div><span className="floating-star">✦</span><span className="floating-flower">✿</span></div><div className="card-content"><div className="card-kicker">IMAGINE & TELL</div><h3>Storybook Studio</h3><p>Build magical stories, memorable characters and illustration prompts.</p><span className="card-link">Open Storybook Studio <ArrowRight size={15}/></span></div></button>
        <button className="studio-card worksheet-card" onClick={() => openStudio('worksheet')}><div className="card-illustration worksheet-illustration"><div className="worksheet-paper"><div className="paper-line long"/><div className="paper-line"/><div className="paper-circle">A</div><div className="paper-line short"/><div className="paper-check">✓</div></div><span className="floating-pencil">✎</span><span className="floating-dot">✦</span></div><div className="card-content"><div className="card-kicker">PLAY & DISCOVER</div><h3>Worksheet Studio</h3><p>Design engaging worksheets, printable activities and learning packs.</p><span className="card-link">Open Worksheet Studio <ArrowRight size={15}/></span></div></button>
      </div>
      <div className="lower-grid"><section className="panel recent-panel"><div className="panel-heading"><div><div className="eyebrow muted">YOUR WORKSPACE</div><h2>Recent projects</h2></div><button className="text-btn" onClick={() => go('projects')}>View all <ArrowRight size={14}/></button></div><div className="project-list">{projects.map((project, i) => <div className="project-row" key={project.title}><div className={`project-icon ${project.color}`}>{i === 0 ? <BookOpen size={19}/> : <PencilRuler size={19}/>}</div><div className="project-info"><strong>{project.title}</strong><span>{project.type} · {project.date}</span></div><button className="more-btn" onClick={() => openStudio(i === 0 ? 'storybook' : 'worksheet')}>Open <ChevronRight size={15}/></button></div>)}</div></section><section className="panel tip-panel"><div className="tip-icon"><Heart size={20}/></div><div className="eyebrow muted">A CREATOR'S NOTE</div><h3>Make room for wonder.</h3><p>The best learning resources start with one thoughtful question: what would make a child curious?</p><span className="tip-decoration">✳</span></section></div>
    </>
  );

  const Studio = () => (
    <>
      <div className="studio-page-intro"><div className="eyebrow muted">CREATE SOMETHING WONDERFUL</div><h1>{studioTitle}</h1><p>{isStory ? 'Turn a little idea into a story worth remembering.' : 'Make playful, purposeful activities that help little minds grow.'}</p></div>
      <div className="mode-switch"><button className={mode === 'prompt' ? 'selected' : ''} onClick={() => {setMode('prompt');setGenerated(false)}}><WandSparkles size={16}/> Prompt Builder <span className="mode-tag">START HERE</span></button><button className={mode === 'ai' ? 'selected' : ''} onClick={() => {setMode('ai');setGenerated(false)}}><Sparkles size={16}/> AI Creator <span className="soon-tag">COMING NEXT</span></button></div>
      {mode === 'ai' ? <div className="coming-panel"><div className="coming-icon"><Sparkles size={27}/></div><div className="eyebrow muted">IN DEVELOPMENT</div><h2>Your creative assistant is on its way.</h2><p>AI Creator will generate storybooks and worksheets directly inside your workspace. We're building the prompt foundation first so the results are structured, consistent and useful.</p><button className="secondary-btn" onClick={() => setMode('prompt')}>Explore Prompt Builder <ArrowRight size={15}/></button></div> : <div className={`builder-layout ${isStory ? "storybook-builder-layout" : "worksheet-builder-layout"}`}><section className="panel builder-panel"><div className="builder-heading"><div className={`builder-icon ${isStory ? 'sage' : 'gold'}`}>{isStory ? <BookOpen size={20}/> : <PencilRuler size={20}/>}</div><div><h2>Let's set the scene</h2><p>Tell us a little about what you want to create.</p></div></div>{isStory ? <div className="story-form-sections">
          <details className="form-section" open><summary><span className="section-number">01</span><span><strong>Story foundation</strong><small>The idea, world, characters and heart of the story</small></span></summary><div className="section-fields">
            <label className="field full"><span>Story idea or working title</span><input value={form.title} onChange={e => update('title', e.target.value)} placeholder="e.g. Finnie and the Missing Butterfly"/></label>
            <label className="field"><span>Target age</span><select value={form.age} onChange={e => update('age', e.target.value)}><option>2–3 years</option><option>3–5 years</option><option>5–7 years</option><option>7–9 years</option></select></label>
            <label className="field"><span>Story length</span><select value={form.pages} onChange={e => update('pages', e.target.value)}><option>5 story pages</option><option>8 story pages</option><option>10 story pages</option><option>12 story pages</option><option>15 story pages</option><option>20 story pages</option></select></label>
            <label className="field full"><span>Theme or genre</span><input value={form.theme} onChange={e => update('theme', e.target.value)} placeholder="e.g. Friendship, woodland animals and adventure"/></label>
            <label className="field full"><span>Main character</span><input value={form.character} onChange={e => update('character', e.target.value)} placeholder="e.g. Foxy, a curious little fox"/></label>
            <label className="field full"><span>Supporting characters <em>Optional</em></span><textarea rows="2" value={form.supportingCharacters} onChange={e => update('supportingCharacters', e.target.value)} placeholder="Names, species and brief roles of friends or helpers"/></label>
            <label className="field full"><span>Story setting / world</span><input value={form.setting} onChange={e => update('setting', e.target.value)} placeholder="e.g. A sunny woodland with a stream and old oak trees"/></label>
            <label className="field full"><span>Main problem or adventure</span><textarea rows="2" value={form.conflict} onChange={e => update('conflict', e.target.value)} placeholder="What challenge, mystery or discovery moves the story forward?"/></label>
            <label className="field full"><span>Moral or learning message</span><textarea rows="2" value={form.lesson} onChange={e => update('lesson', e.target.value)} placeholder="e.g. Small acts of kindness can make a big difference."/></label>
            <label className="field full"><span>Desired ending</span><select value={form.ending} onChange={e => update('ending', e.target.value)}><option>Hopeful and heartwarming</option><option>Funny and joyful</option><option>Calm and reassuring</option><option>Surprising but satisfying</option><option>Open ending for a series</option></select></label>
          </div></details>
          <details className="form-section"><summary><span className="section-number">02</span><span><strong>Story structure</strong><small>Choose the storytelling approach and reading experience</small></span></summary><div className="section-fields">
            <label className="field"><span>Book format</span><select value={form.storyFormat} onChange={e => update('storyFormat', e.target.value)}><option>Standalone story</option><option>Part of a series</option><option>Series pilot / first book</option></select></label>
            <label className="field"><span>Narration style</span><select value={form.narration} onChange={e => update('narration', e.target.value)}><option>Third-person narrator</option><option>First-person narrator</option><option>Dialogue-led storytelling</option></select></label>
            <label className="field"><span>Plot structure</span><select value={form.plot} onChange={e => update('plot', e.target.value)}><option>Problem-solving adventure</option><option>Discovery and exploration</option><option>Friendship and cooperation</option><option>Gentle everyday story</option><option>Imaginative fantasy</option><option>Cause and effect</option></select></label>
            <label className="field"><span>Emotional tone</span><select value={form.tone} onChange={e => update('tone', e.target.value)}><option>Warm and heartwarming</option><option>Funny and playful</option><option>Exciting and adventurous</option><option>Gentle and reassuring</option><option>Wonder-filled and magical</option></select></label>
            <label className="field"><span>Vocabulary</span><select value={form.vocabulary} onChange={e => update('vocabulary', e.target.value)}><option>Very simple, repetitive words</option><option>Simple, familiar vocabulary</option><option>Growing vocabulary with context clues</option><option>Rich descriptive language</option></select></label>
            <label className="field"><span>Reading experience</span><select value={form.readingLevel} onChange={e => update('readingLevel', e.target.value)}><option>Read-aloud</option><option>Early independent reader</option><option>Shared reading with discussion</option></select></label>
            <label className="field"><span>Dialogue amount</span><select value={form.dialogue} onChange={e => update('dialogue', e.target.value)}><option>Minimal dialogue</option><option>Balanced narration and dialogue</option><option>Dialogue-rich</option></select></label>
          </div></details>
          <details className="form-section"><summary><span className="section-number">03</span><span><strong>Character development</strong><small>Lock the visual identity and personality of each character</small></span></summary><div className="section-fields">
            <label className="field full"><span>Physical appearance</span><textarea rows="2" value={form.appearance} onChange={e => update('appearance', e.target.value)} placeholder="Fur / skin / hair color, eye color, body shape, size and other visible traits"/></label>
            <label className="field full"><span>Personality traits</span><input value={form.personality} onChange={e => update('personality', e.target.value)} placeholder="e.g. Curious, thoughtful, brave but sometimes shy"/></label>
            <label className="field full"><span>Clothing and accessories</span><input value={form.clothing} onChange={e => update('clothing', e.target.value)} placeholder="e.g. Teal scarf tied around the neck in every scene"/></label>
            <label className="field full"><span>Distinctive features</span><input value={form.distinctive} onChange={e => update('distinctive', e.target.value)} placeholder="e.g. White tail tip, one small freckle beside the left eye"/></label>
            <label className="field full"><span>Character relationships</span><textarea rows="2" value={form.relationships} onChange={e => update('relationships', e.target.value)} placeholder="How the main character knows and relates to supporting characters"/></label>
            <label className="field full"><span>Character consistency</span><select value={form.consistency} onChange={e => update('consistency', e.target.value)}><option>Standard consistency</option><option>Strict visual consistency</option><option>Character locked: repeat exact master description</option></select></label>
          </div></details>
          <details className="form-section"><summary><span className="section-number">04</span><span><strong>Book and print specifications</strong><small>Set page layout, print margins and numbering</small></span></summary><div className="section-fields">
            <label className="field"><span>Book size</span><select value={form.bookSize} onChange={e => update('bookSize', e.target.value)}><option>20 × 20 cm square</option><option>A4 portrait</option><option>A4 landscape</option><option>A5 portrait</option><option>US Letter portrait</option><option>Custom size (describe below)</option></select></label>
            <label className="field full"><span>Custom dimensions <em>Only if custom size selected</em></span><input value={form.customSize} onChange={e => update('customSize', e.target.value)} placeholder="e.g. 18 × 18 cm, 2400 × 2400 px at 300 DPI"/></label>
            <label className="field"><span>Orientation</span><select value={form.orientation} onChange={e => update('orientation', e.target.value)}><option>Square</option><option>Portrait</option><option>Landscape</option></select></label>
            <label className="field"><span>Bleed</span><select value={form.bleed} onChange={e => update('bleed', e.target.value)}><option>None</option><option>3 mm</option><option>5 mm</option></select></label>
            <label className="field"><span>Safe margin</span><select value={form.safeMargin} onChange={e => update('safeMargin', e.target.value)}><option>5 mm</option><option>10 mm</option><option>12 mm</option><option>15 mm</option></select></label>
            <label className="field"><span>Text placement</span><select value={form.textPlacement} onChange={e => update('textPlacement', e.target.value)}><option>Text below illustration</option><option>Text above illustration</option><option>Text beside illustration</option><option>Text over clear area of illustration</option><option>Separate text page and illustration page</option></select></label>
            <label className="field"><span>Illustration layout</span><select value={form.illustrationPlacement} onChange={e => update('illustrationPlacement', e.target.value)}><option>One full-page illustration per story page</option><option>Half-page illustration</option><option>Spot illustrations</option><option>Two-page spread</option><option>Flexible composition per page</option></select></label>
            <label className="field"><span>Page numbering</span><select value={form.pageNumbering} onChange={e => update('pageNumbering', e.target.value)}><option>Manual (leave blank space)</option><option>Automatic numbering</option><option>No page numbers</option></select></label>
            <label className="field"><span>Number position</span><select value={form.pageNumberPosition} onChange={e => update('pageNumberPosition', e.target.value)}><option>Bottom center</option><option>Bottom left</option><option>Bottom right</option></select></label>
            <label className="field"><span>Reserved footer space</span><select value={form.footerSpace} onChange={e => update('footerSpace', e.target.value)}><option>Small</option><option>Medium</option><option>Large</option></select></label>
          </div><p className="field-note">The cover is treated separately. Manual numbering reserves a clear footer area on interior story pages. Final bleed and safe margins must also be applied during page layout/export.</p></details>
          <details className="form-section"><summary><span className="section-number">05</span><span><strong>Illustration direction</strong><small>Choose a visual style and keep the artwork cohesive</small></span></summary><div className="section-fields">
            <label className="field"><span>Illustration style</span><select value={form.illustrationStyle} onChange={e => update('illustrationStyle', e.target.value)}><option>Soft watercolor</option><option>3D cartoon</option><option>Pastel vector</option><option>Colored pencil</option><option>Gouache painting</option><option>Digital storybook</option><option>Custom style</option></select></label>
            <label className="field"><span>Color palette</span><select value={form.palette} onChange={e => update('palette', e.target.value)}><option>Warm natural woodland palette</option><option>Soft pastel palette</option><option>Bright playful primary colors</option><option>Earthy muted colors</option><option>Cool dreamy palette</option><option>Custom palette</option></select></label>
            <label className="field"><span>Lighting and atmosphere</span><select value={form.lighting} onChange={e => update('lighting', e.target.value)}><option>Soft, gentle natural lighting</option><option>Warm golden-hour lighting</option><option>Bright cheerful daylight</option><option>Dreamy magical glow</option><option>Cozy indoor lighting</option></select></label>
            <label className="field"><span>Background detail</span><select value={form.backgroundDetail} onChange={e => update('backgroundDetail', e.target.value)}><option>Simple, minimal backgrounds</option><option>Moderate detail, uncluttered</option><option>Rich, immersive environments</option></select></label>
            <label className="field full"><span>Composition guidance</span><textarea rows="2" value={form.composition} onChange={e => update('composition', e.target.value)} placeholder="e.g. Clear focal point, expressive faces, varied camera angles and child-friendly framing"/></label>
            <label className="field full"><span>Custom illustration style <em>Optional</em></span><textarea rows="2" value={form.customStyle} onChange={e => update('customStyle', e.target.value)} placeholder="Add any specific medium, outline, texture or rendering preferences"/></label>
            <label className="field full"><span>Negative prompt / things to avoid</span><textarea rows="2" value={form.negativePrompt} onChange={e => update('negativePrompt', e.target.value)}/></label>
          </div></details>
          <details className="form-section"><summary><span className="section-number">06</span><span><strong>Production deliverables</strong><small>Choose a complete, consistent book-production package</small></span></summary><div className="deliverable-list">
            {['Three title options and story concept','Story architecture: beginning, development, climax and resolution','Character Bible with master visual descriptions','Complete manuscript with exact page-by-page text','Storyboard for every page: composition, action, setting and emotion','Separate detailed cover illustration prompt','One independent illustration prompt for every story page','Reusable character-lock instructions and negative prompt','Continuity, age-suitability and production quality-control checklist'].map(item => <div className="deliverable-item" key={item}><span className="deliverable-check">✓</span><span>{item}</span></div>)}
          </div></details>
        </div> : <>
          <style>{`
            .prompt-library-panel { margin-bottom: 18px; padding: 22px; }
            .random-idea-card { display:flex; align-items:center; justify-content:space-between; gap:20px; padding:18px; margin:16px 0; border:1px solid #dfe8dc; border-radius:14px; background:#f6f8f3; }
            .random-idea-copy { min-width:0; flex:1; }
            .random-idea-copy h3 { margin:6px 0; font-size:calc(1.17em - 1px); }
            .random-idea-copy p { margin:0; color:#68736a; }
            .random-idea-result { display:flex; flex-direction:column; gap:4px; margin-top:12px; padding:12px; border-radius:10px; background:#fff; border:1px solid #e3e9df; }
            .random-idea-result span,.random-idea-result small { color:#68736a; }
            .random-idea-actions { display:flex; flex-direction:column; align-items:stretch; gap:8px; flex-shrink:0; }
            .library-heading { display:flex; justify-content:space-between; gap:12px; margin:18px 0 10px; }
            .library-heading span { color:#788078; }
            .library-dropdown-field { max-width:100%; margin-top:12px; }
            .library-dropdown-field select { width:100%; }
            /* Worksheet Studio readability pass: stronger, comfortably readable type */
            .worksheet-builder-layout .builder-heading h2 { font-size:21px; }
            .worksheet-builder-layout .builder-heading p { font-size:15px; line-height:1.55; }
            .worksheet-builder-layout .prompt-library-panel .panel-heading h2 { font-size:20px; }
            .worksheet-builder-layout .random-idea-copy p { font-size:14px; line-height:1.55; }
            .worksheet-builder-layout .random-idea-copy .eyebrow { font-size:11px; }
            .worksheet-builder-layout .random-idea-result strong { font-size:15px; }
            .worksheet-builder-layout .random-idea-result span,
            .worksheet-builder-layout .random-idea-result small { font-size:13px; line-height:1.5; }
            .worksheet-builder-layout .library-heading strong { font-size:15px; }
            .worksheet-builder-layout .library-heading span { font-size:13px; }
            .worksheet-builder-layout .library-dropdown-field > span { font-size:14px; font-weight:800; color:#485442; }
            .worksheet-builder-layout .library-dropdown-field select { font-size:14px; }
            .worksheet-builder-layout .worksheet-brief-grid { margin-top:20px; }
            .worksheet-builder-layout .worksheet-brief-grid > .field.full:first-child .eyebrow { font-size:12px; }
            .worksheet-builder-layout .worksheet-brief-grid > .field.full:first-child h3 { font-size:21px; }
            .worksheet-builder-layout .worksheet-brief-grid > .field.full:first-child .field-note,
            .worksheet-builder-layout .worksheet-brief-grid .field-note { font-size:13px; font-weight:600; color:#596451; line-height:1.5; }
            .worksheet-builder-layout .worksheet-brief-grid .field > span { font-size:14px; font-weight:800; color:#485442; }
            .worksheet-builder-layout .worksheet-brief-grid input,
            .worksheet-builder-layout .worksheet-brief-grid select,
            .worksheet-builder-layout .worksheet-brief-grid textarea { font-size:14px; }
            .worksheet-builder-layout .worksheet-brief-grid input::placeholder,
            .worksheet-builder-layout .worksheet-brief-grid textarea::placeholder { font-size:14px; }
            .worksheet-builder-layout .builder-footer > span { font-size:13px; }
            .worksheet-builder-layout .builder-footer .primary-btn { font-size:14px; }
            .worksheet-builder-layout .output-top .eyebrow { font-size:12px; }
            .worksheet-builder-layout .output-status { font-size:11px; }
            .worksheet-builder-layout .output-ready { font-size:15px; font-weight:700; }
            .worksheet-builder-layout .output-description { font-size:14px; line-height:1.6; }
            .worksheet-builder-layout .prompt-preview { font-size:13px; line-height:1.65; }
            .worksheet-builder-layout .copy-btn { font-size:14px; }
            .worksheet-builder-layout .empty-output h3 { font-size:18px; }
            .worksheet-builder-layout .empty-output p { font-size:14px; line-height:1.6; }
            .worksheet-builder-layout .output-hint { font-size:13px; }
            @media(max-width:700px) {
              .worksheet-builder-layout .worksheet-brief-grid .field > span,
              .worksheet-builder-layout .worksheet-brief-grid input,
              .worksheet-builder-layout .worksheet-brief-grid select,
              .worksheet-builder-layout .worksheet-brief-grid textarea,
              .worksheet-builder-layout .library-dropdown-field select { font-size:14px; }
              .worksheet-builder-layout .prompt-preview { font-size:13px; }
            }
            .worksheet-brief-grid { margin-top:20px; }
            .worksheet-brief-grid > .field.full:first-child .eyebrow { font-size:calc(1em + 1px); }
            .worksheet-brief-grid > .field.full:first-child h3 { font-size:calc(1.17em + 1px); }
            .worksheet-brief-grid .field > span {
              font-size:calc(1em + 1px);
              font-weight:800;
              color:#485442;
            }
            .worksheet-brief-grid > .field.full:first-child .field-note,
            .worksheet-brief-grid .field-note {
              font-size:calc(0.9em + 1px);
              font-weight:600;
              color:#596451;
            }
            .worksheet-brief-grid input,
            .worksheet-brief-grid select,
            .worksheet-brief-grid textarea { font-size:calc(1em + 1px); }
            .worksheet-brief-grid input::placeholder,
            .worksheet-brief-grid textarea::placeholder { font-size:calc(1em + 1px); }
            .builder-footer > span { font-size:calc(0.9em + 1px); }
            .worksheet-brief-grid h3 { margin:5px 0 0; }
            @media(max-width:700px) {
              .random-idea-card { align-items:stretch; flex-direction:column; }
              .random-idea-actions { flex-direction:row; flex-wrap:wrap; }
              .library-heading { flex-direction:column; gap:3px; }
            }
          `}</style>
          <section className="panel prompt-library-panel">
            <div className="panel-heading">
              <div><div className="eyebrow muted">START WITH AN IDEA</div><h2>Worksheet Prompt Library</h2></div>
              <span className="mode-tag">READY-MADE IDEAS</span>
            </div>
            <div className="random-idea-card">
              <div className="random-idea-copy"><div className="eyebrow muted">NEED A LITTLE INSPIRATION?</div><h3>Random Worksheet Idea</h3><p>Let MiniLearners suggest an educational activity. You can try another idea or use it to fill in your brief.</p>
                {randomIdea && <div className="random-idea-result"><strong>{randomIdea.title}</strong><span>{randomIdea.category} · {randomIdea.age} · {randomIdea.activity}</span><small>{randomIdea.objective}</small></div>}
              </div>
              <div className="random-idea-actions"><button className="secondary-btn" type="button" onClick={suggestRandomWorksheetIdea}><WandSparkles size={15}/> {randomIdea ? 'Try another idea' : 'Surprise me!'}</button>{randomIdea && <button className="text-btn" type="button" onClick={() => useWorksheetIdea(randomIdea)}>Use this idea <ArrowRight size={14}/></button>}</div>
            </div>
            <div className="library-heading"><strong>Browse ready-made prompts</strong><span>Select a template to pre-fill your brief</span></div>
            <label className="field library-dropdown-field">
              <span>Choose a worksheet prompt</span>
              <select value={selectedLibraryIdea} onChange={e => {
                const idea = worksheetPromptLibrary.find(item => item.id === e.target.value);
                if (idea) useWorksheetIdea(idea);
              }}>
                <option value="">Select a ready-made prompt...</option>
                <optgroup label="Counting & Numbers"><option value="animal-counting">My First Animal Counting Worksheet</option></optgroup>
                <optgroup label="Alphabet & Literacy"><option value="alphabet-tracing">My First Letter Tracing Pack</option></optgroup>
                <optgroup label="Matching & Puzzles"><option value="dinosaur-match">Dinosaur Matching Fun</option></optgroup>
                <optgroup label="Shapes & Colours"><option value="shape-colour">Shapes and Colours Around Us</option></optgroup>
                <optgroup label="Fine Motor Skills"><option value="fine-motor">Little Hands Practice Pack</option></optgroup>
                <optgroup label="Science & Nature"><option value="life-cycle">From Caterpillar to Butterfly</option></optgroup>
                <optgroup label="Bible Learning"><option value="bible-kindness">The Good Samaritan: Kindness Activities</option></optgroup>
                <optgroup label="Seasonal Activities"><option value="seasonal">A Little Christmas Activity Pack</option></optgroup>
              </select>
            </label>
          </section>
          <div className="form-grid worksheet-brief-grid">
            <div className="field full"><div className="eyebrow muted">CUSTOMISE YOUR PROJECT</div><h3>Worksheet brief</h3><p className="field-note">Start with a library idea or create your own. You can edit every field.</p></div>
            <label className="field full"><span>Worksheet title or topic</span><input value={form.title} onChange={e => update('title', e.target.value)} placeholder="e.g. My First Animal Counting Worksheet"/></label>
            <label className="field"><span>Target age</span><select value={form.age} onChange={e => update('age', e.target.value)}><option value="3–5 years">3–5 years (Preschool)</option><option value="5–7 years">5–7 years (Kindergarten / Early Primary)</option><option value="7–9 years">7–9 years (Lower Primary)</option><option value="9–11 years">9–11 years (Upper Primary)</option><option value="11–13 years">11–13 years (Middle School)</option><option>Custom age range</option></select></label>
            {form.age === 'Custom age range' && <label className="field"><span>Enter custom age range</span><input value={form.customAgeRange || ''} onChange={e => update('customAgeRange', e.target.value)} placeholder="e.g. 6–8 years"/></label>}
            <label className="field"><span>Difficulty</span><select value={form.difficulty} onChange={e => update('difficulty', e.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
            <label className="field"><span>Subject</span><select value={form.subjectCategory || 'Early Learning'} onChange={e => update('subjectCategory', e.target.value)}><option>Mathematics</option><option>English Language Arts</option><option>Science</option><option>Social Studies</option><option>Art &amp; Creativity</option><option>Early Learning</option><option>Bible Learning</option><option>Custom Subject</option></select></label>
            {form.subjectCategory === 'Custom Subject' && <label className="field"><span>Enter custom subject</span><input value={form.customSubjectCategory || ''} onChange={e => update('customSubjectCategory', e.target.value)} placeholder="e.g. Financial Literacy"/></label>}
            <label className="field full"><span>Topic / specific skill</span><input value={form.subject} onChange={e => update('subject', e.target.value)} placeholder="e.g. Multiplication, fractions, uppercase letters A–E"/></label>
            <label className="field"><span>Illustration theme</span><select value={form.worksheetTheme} onChange={e => update('worksheetTheme', e.target.value)}><option value="">Choose a theme (optional)</option><option>Animals</option><option>Plants &amp; Nature</option><option>Ocean Life</option><option>Dinosaurs</option><option>Space</option><option>Transportation</option><option>Insects &amp; Butterflies</option><option>Weather &amp; Seasons</option><option>Food &amp; Fruits</option><option>Community Helpers</option><option>Fairy Tales &amp; Fantasy</option><option>Custom theme</option><option>No specific theme</option></select></label>
            {form.worksheetTheme === 'Custom theme' && <label className="field"><span>Describe your custom theme</span><input value={form.customWorksheetTheme} onChange={e => update('customWorksheetTheme', e.target.value)} placeholder="e.g. Woodland fairies and mushrooms"/></label>}
            <label className="field"><span>Illustration / visual style</span><select value={form.worksheetIllustrationStyle} onChange={e => update('worksheetIllustrationStyle', e.target.value)}><option>Cute clean cartoon</option><option>Soft watercolor</option><option>Flat vector illustration</option><option>Hand-drawn storybook</option><option>Pastel doodle</option><option>Paper-cut collage</option><option>Bold simple outlines</option><option>Minimal line art</option><option>Realistic educational illustration</option><option>Custom visual style</option></select></label>
            {form.worksheetIllustrationStyle === 'Custom visual style' && <label className="field"><span>Describe your visual style</span><input value={form.worksheetStyle} onChange={e => update('worksheetStyle', e.target.value)} placeholder="e.g. Soft gouache with warm outlines"/></label>}
            <label className="field"><span>Colour palette</span><select value={form.worksheetColourPalette} onChange={e => update('worksheetColourPalette', e.target.value)}><option>Automatic Palette</option><option>Pastel Rainbow</option><option>Bright &amp; Playful</option><option>Soft Earthy</option><option>Ocean Colours</option><option>Monochrome</option><option>Custom Colours</option></select></label>
            {form.worksheetColourPalette === 'Custom Colours' && <label className="field"><span>Describe your colours</span><input value={form.customWorksheetColours} onChange={e => update('customWorksheetColours', e.target.value)} placeholder="e.g. Lavender, peach, cream and plum; #C8B6E2"/></label>}
            <label className="field"><span>Decoration level</span><select value={form.worksheetDecorationLevel} onChange={e => update('worksheetDecorationLevel', e.target.value)}><option>Minimal, mostly white space</option><option>Balanced, attractive but uncluttered</option><option>Playful, more decorative accents</option></select></label>
            <label className="field"><span>Worksheet language</span><select value={form.worksheetLanguage} onChange={e => update('worksheetLanguage', e.target.value)}><option>English</option><option>Bahasa Indonesia</option><option>Bilingual: English + Bahasa Indonesia</option><option>Custom language</option></select></label>
            {form.worksheetLanguage === 'Custom language' && <label className="field"><span>Enter worksheet language</span><input value={form.customWorksheetLanguage} onChange={e => update('customWorksheetLanguage', e.target.value)} placeholder="e.g. Spanish, Mandarin Chinese"/></label>}
            <label className="field"><span>Activity format</span><select value={form.activity} onChange={e => update('activity', e.target.value)}>{['Tracing','Matching','Counting','Coloring','Cut and paste','Sorting','Mazes','Patterns','Phonics','Writing','Multiple choice','Fill in the blanks','Short answer','Word problems','Problem solving','Reading comprehension','Calculations','Graphing & data','Mixed activity pack','Custom activity format'].map(v => <option key={v}>{v}</option>)}</select></label>
            {form.activity === 'Custom activity format' && <label className="field"><span>Describe your custom activity format</span><input value={form.customActivity || ''} onChange={e => update('customActivity', e.target.value)} placeholder="e.g. Match equations to visual models"/></label>}
            <label className="field"><span>Learning objective</span><input value={form.objective} onChange={e => update('objective', e.target.value)} placeholder="e.g. Recognize and trace numbers 1–10"/></label>
            <label className="field"><span>Number of interior pages</span><select value={form.worksheetPages} onChange={e => update('worksheetPages', e.target.value)}><option>Automatic</option><option>1 page</option><option>2 pages</option><option>3 pages</option><option>4 pages</option><option>5 pages</option><option>6 pages</option><option>10 pages</option><option value="Custom number">Custom number</option></select></label>
            {form.worksheetPages === 'Custom number' && <label className="field"><span>Enter number of interior pages</span><input type="number" min="1" max="100" step="1" value={form.worksheetCustomPages} onChange={e => update('worksheetCustomPages', e.target.value)} placeholder="e.g. 12"/></label>}
            <label className="field full worksheet-cover-option"><span className="worksheet-cover-label"><input type="checkbox" checked={form.worksheetIncludeCover} onChange={e => update('worksheetIncludeCover', e.target.checked)}/> Include a separate cover page</span><small>The cover is additional to your selected number of interior worksheet pages.</small></label>
            <label className="field"><span>Paper size</span><select value={form.paperSize} onChange={e => update('paperSize', e.target.value)}><option>A4 portrait</option><option>A4 landscape</option><option>A5 portrait</option><option>US Letter portrait</option><option>US Letter landscape</option></select></label>
            <label className="field full"><span>Visual theme or art direction</span><input value={form.worksheetStyle} onChange={e => update('worksheetStyle', e.target.value)} placeholder="e.g. Soft pastel farm illustrations, clean white background"/></label>
          </div>
        </>}<div className="builder-footer"><span><Lightbulb size={15}/> You can refine the prompt before using it.</span><button className="primary-btn" onClick={generatePrompt}>{isStory ? "Generate prompt" : "Quick Create"} <Sparkles size={15}/></button></div></section><aside className="panel output-panel"><div className="output-top"><div className="eyebrow muted">YOUR PROMPT</div><div className="output-status"><span className="status-dot"/> READY WHEN YOU ARE</div></div>{generated ? <><div className="output-ready"><Check size={17}/> Your prompt is ready</div><p className="output-description">{isStory ? "Copy this structured brief and paste it into your preferred AI tool." : "Your six-stage worksheet production prompt is ready. Copy it into your preferred AI tool to generate the complete package."}</p><pre className="prompt-preview">{promptText}</pre><button className="primary-btn copy-btn" onClick={copyPrompt}>{copied ? <Check size={16}/> : <Copy size={16}/>} {copied ? 'Copied!' : 'Copy full prompt'}</button></> : <div className="empty-output"><div className="empty-icon"><FileText size={26}/></div><h3>Your prompt will appear here</h3><p>Complete the brief, then select {isStory ? 'Generate prompt' : 'Quick Create'}. We'll prepare a structured production prompt for you.</p><div className="output-hint"><Sparkles size={15}/> Thoughtfully structured for better results</div></div>}</aside></div>}{!isStory && <WorksheetPackageReview/>}
    </>
  );

  const SettingsPage = () => {
    const sections = [
      { id: 'account', title: 'Account Settings', subtitle: 'Your profile and sign-in details', icon: <Settings size={17}/> },
      { id: 'language', title: 'Language & Region', subtitle: 'Language, timezone and formats', icon: <BookOpen size={17}/> },
      { id: 'appearance', title: 'Appearance', subtitle: 'Make your workspace comfortable', icon: <Palette size={17}/> },
      { id: 'creation', title: 'Creation Preferences', subtitle: 'Your default project settings', icon: <Sparkles size={17}/> },
      { id: 'ai', title: 'AI Provider', subtitle: 'Choose the AI tool you usually use', icon: <Lightbulb size={17}/> },
      { id: 'plan', title: 'Plan & Purchases', subtitle: 'Access and activation details', icon: <Heart size={17}/> },
      { id: 'privacy', title: 'Privacy & Security', subtitle: 'Your data and account protection', icon: <Settings size={17}/> },
      { id: 'help', title: 'Help & Support', subtitle: 'Guides and getting help', icon: <BookOpen size={17}/> }
    ];
    const field = (label, key, options) => <label className="settings-field"><span>{label}</span><select value={preferences[key]} onChange={e => updatePreference(key, e.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select></label>;
    const toggle = (label, key, description) => <label className="settings-toggle"><span><strong>{label}</strong><small>{description}</small></span><input type="checkbox" checked={preferences[key]} onChange={e => updatePreference(key, e.target.checked)}/></label>;
    const active = sections.find(section => section.id === settingsSection);
    return <div className="settings-page">
      <div className="settings-heading"><div><div className="eyebrow muted">MAKE IT YOURS</div><h1>Settings</h1><p>Shape your creative workspace. Your choices should make creating feel easier.</p></div><span className="settings-guest-pill">GUEST WORKSPACE</span></div>
      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings categories">{sections.map(section => <button key={section.id} className={`settings-nav-item ${settingsSection === section.id ? 'active' : ''}`} onClick={() => setSettingsSection(section.id)}><span className="settings-nav-icon">{section.icon}</span><span><strong>{section.title}</strong><small>{section.subtitle}</small></span><ChevronRight size={15}/></button>)}</nav>
        <section className="settings-content panel">
          <div className="settings-content-heading"><div><div className="eyebrow muted">WORKSPACE PREFERENCES</div><h2>{active.title}</h2><p>{active.subtitle}</p></div></div>
          {settingsSection === 'account' && <div className="settings-section-body">
            <div className="settings-profile-card"><div className="settings-avatar">ML</div><div><strong>Guest Creator</strong><span>Guest access · No account connected</span></div><span className="settings-status">GUEST</span></div>
            <div className="settings-info-box"><strong>Your creative space is ready to explore.</strong><p>Create an account when registration becomes available to save projects, sync preferences across devices and manage purchases.</p></div>
            <div className="settings-detail-row"><span>Profile details</span><strong>Available after registration</strong></div>
            <div className="settings-detail-row"><span>Email and password</span><strong>Not connected</strong></div>
            <div className="settings-detail-row"><span>Account deletion</span><strong>No account to delete</strong></div>
          </div>}
          {settingsSection === 'language' && <div className="settings-section-body">
            <p className="settings-intro">Choose the language used across the MiniLearners interface. This is separate from the language of an individual storybook or worksheet.</p>
            <div className="settings-fields-grid">{field('App language','appLanguage',['English','Bahasa Indonesia'])}{field('Country / region','country',['Indonesia','Malaysia','United States','United Kingdom','Australia','Other'])}{field('Timezone','timezone',['Asia/Jakarta','Asia/Makassar','Asia/Jayapura','Asia/Kuala_Lumpur','Asia/Singapore','UTC'])}{field('Date format','dateFormat',['DD/MM/YYYY','MM/DD/YYYY','YYYY-MM-DD'])}{field('Number format','numberFormat',['1,234.56','1.234,56','1 234,56'])}</div>
            <div className="settings-info-box"><strong>Good to know</strong><p>Changing the app language will not translate existing projects. You can choose a different creation language for each project.</p></div>
          </div>}
          {settingsSection === 'appearance' && <div className="settings-section-body">
            <p className="settings-intro">A calm workspace should feel comfortable on your screen, day or night.</p>
            <div className="settings-choice-group"><strong>Colour theme</strong><div className="settings-choice-row">{['Light','Dark','System'].map(value => <button key={value} className={`settings-choice ${preferences.appearance === value ? 'selected' : ''}`} onClick={() => updatePreference('appearance',value)}><span className={`theme-swatch ${value.toLowerCase()}`}/>{value}</button>)}</div><small>Theme selection is a preview control for now; app-wide theme switching will be connected with preference persistence.</small></div>
            <div className="settings-fields-grid">{field('Workspace density','density',['Comfortable','Compact'])}{field('Desktop sidebar','sidebar',['Expanded','Collapsed'])}</div>
            {toggle('Reduce motion','reducedMotion','Use fewer animations and movement effects.')}
            <div className="settings-info-box"><strong>MiniLearners identity stays familiar</strong><p>Light and dark themes will retain the warm, thoughtful MiniLearners visual identity.</p></div>
          </div>}
          {settingsSection === 'creation' && <div className="settings-section-body">
            <p className="settings-intro">Set starting points for new projects. You can always change these inside an individual studio.</p>
            <div className="settings-subheading">Studio defaults</div><div className="settings-fields-grid">{field('Storybook page size','storyPaper',['20 × 20 cm square','A4 portrait','A4 landscape','A5 portrait','US Letter portrait'])}{field('Worksheet page size','worksheetPaper',['A4 portrait','A4 landscape','A5 portrait','US Letter portrait','US Letter landscape'])}{field('Default orientation','orientation',['Portrait','Landscape','Square'])}</div>
            <div className="settings-subheading">Visual direction</div><div className="settings-fields-grid">{field('Illustration style','visualStyle',['Automatic','Soft watercolor','Cute cartoon','Modern flat illustration','Hand-drawn','Realistic','Minimalist','No preference'])}{field('Colour palette','palette',['Automatic','Pastel Rainbow','Bright & Playful','Soft Earthy','Ocean Colours','Monochrome','Custom Colours'])}{field('Default creation language','creationLanguage',['English','Bahasa Indonesia'])}</div>
            <div className="settings-info-box"><strong>Automatic means thoughtful, not one-size-fits-all.</strong><p>When selected, the visual style and palette should complement the project theme and target age. Project-specific choices always take priority.</p></div>
          </div>}
          {settingsSection === 'ai' && <div className="settings-section-body">
            <p className="settings-intro">Tell us which AI tool you usually work with so we can tailor guidance and instructions.</p>
            <div className="settings-provider-grid">{['ChatGPT','Gemini','Claude','Other','No preference'].map(provider => <button key={provider} className={`settings-provider ${preferences.aiProvider === provider ? 'selected' : ''}`} onClick={() => updatePreference('aiProvider',provider)}><span className="provider-mark">{provider === 'ChatGPT' ? '✳' : provider === 'Gemini' ? '✦' : provider === 'Claude' ? '✳' : '＋'}</span><strong>{provider}</strong><span>{preferences.aiProvider === provider ? 'Selected' : 'Choose provider'}</span></button>)}</div>
            <div className="settings-info-box"><strong>Your AI account stays yours.</strong><p>MiniLearners prepares prompts. It does not connect to your AI account, collect API keys or passwords, or charge AI usage fees.</p></div>
          </div>}
          {settingsSection === 'plan' && <div className="settings-section-body">
            <div className="settings-plan-card"><div><span className="eyebrow">CURRENT ACCESS</span><h3>Guest Preview</h3><p>Explore the creative workspace. Account registration and trial activation will be available in a later release.</p></div><span className="settings-plan-icon"><Sprout size={26}/></span></div>
            <div className="settings-subheading">Full Access includes</div><div className="settings-benefit-list"><span>✓ Storybook Studio</span><span>✓ Worksheet Studio</span><span>✓ Unlimited prompt packages</span><span>✓ Projects and saved prompts</span><span>✓ Access across your devices</span></div>
            <div className="settings-info-box"><strong>One-time purchase. No subscription.</strong><p>Indonesia and Malaysia customers will use Lynk.id. Other international customers will use Gumroad. Prices will be shown on the relevant storefront, not inside the app.</p></div>
            <div className="settings-detail-row"><span>Purchase history</span><strong>Available after sign-in</strong></div><div className="settings-detail-row"><span>Activation code</span><strong>Not yet activated</strong></div>
          </div>}
          {settingsSection === 'privacy' && <div className="settings-section-body">
            <p className="settings-intro">Your creative work and account details deserve careful handling.</p>
            <div className="settings-security-list"><div><strong>Sign-in security</strong><span>Password recovery and verified email will be available with accounts.</span></div><div><strong>Active sessions</strong><span>Device and session management requires a registered account.</span></div><div><strong>Your data</strong><span>Data export and account deletion controls will be available in your account.</span></div><div><strong>Project recovery</strong><span>Recoverable project backups are planned for a 30-day retention period.</span></div></div>
            <div className="settings-info-box"><strong>Privacy by design</strong><p>MiniLearners does not ask for external AI passwords or API keys. Account and data controls will be enabled as the secure account system is implemented.</p></div>
          </div>}
          {settingsSection === 'help' && <div className="settings-section-body">
            <p className="settings-intro">A little guidance when you need it. Start with the basics, then get back to creating.</p>
            <div className="settings-help-list"><button disabled><span className="help-list-icon"><BookOpen size={18}/></span><span><strong>Getting started</strong><small>Find your way around MiniLearners Creator Studio</small></span><ArrowRight size={16}/></button><button disabled><span className="help-list-icon"><BookOpen size={18}/></span><span><strong>Creating a storybook</strong><small>Build a brief and prepare your complete storybook prompt</small></span><ArrowRight size={16}/></button><button disabled><span className="help-list-icon"><PencilRuler size={18}/></span><span><strong>Creating worksheets</strong><small>Plan age-appropriate learning activities and pages</small></span><ArrowRight size={16}/></button><button disabled><span className="help-list-icon"><Sparkles size={18}/></span><span><strong>Using your own AI tool</strong><small>Copy prompts into ChatGPT, Gemini, Claude or another tool</small></span><ArrowRight size={16}/></button><button disabled><span className="help-list-icon"><Heart size={18}/></span><span><strong>Contact and feedback</strong><small>Support options will be available with the public beta</small></span><ArrowRight size={16}/></button></div>
            <div className="settings-info-box"><strong>Need a hand?</strong><p>Help content is being prepared. These links are currently guides planned for the customer launch, not live support actions.</p></div>
          </div>}
          <div className="settings-footer-note"><span><Check size={14}/> Selections update this page preview</span><small>Settings are not yet saved after refresh or synced to an account.</small></div>
        </section>
      </div>
    </div>;
  };

  const SimplePage = ({ title, description, children }) => <div className="simple-page"><div className="eyebrow muted">YOUR CREATIVE SPACE</div><h1>{title}</h1><p>{description}</p>{children}</div>;

  return <div className="app-shell"><Sidebar/>{mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)}/>}<main className="main-area"><Header/><div className="page-content">{page === 'dashboard' ? <Dashboard/> : page === 'storybook' ? <StorybookWorkflow form={form}/> : page === 'worksheet' ? Studio() : page === 'projects' ? <SimplePage title="My Projects" description="Your creative ideas, all in one place."><div className="panel empty-projects"><FolderOpen size={30}/><h3>Your saved projects will live here.</h3><p>Project saving and account sync are part of the next development stage. For now, you can create and copy prompts in either studio.</p><button className="primary-btn" onClick={() => openStudio('storybook')}>Create your first project <ArrowRight size={15}/></button></div></SimplePage> : <SettingsPage/>}</div><footer className="footer"><span>© 2026 MiniLearners Creator Studio</span><span>Made for little learners, and the big imaginations behind them. <Heart size={12}/></span></footer></main></div>;
}

export default App;
