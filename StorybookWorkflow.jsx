import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, Copy, Sparkles, WandSparkles } from 'lucide-react';
import './StorybookWorkflow.css';

const STORAGE_KEY = 'mlcs-storybook-studio-v22';
const defaults = {
  title: '', age: '3–5 years', language: 'English', customLanguage: '', pages: '10 story pages', customPages: '20', theme: '', customTheme: '', character: '', characterType: 'Friendly animal', customCharacter: '', supportingCharacters: '', setting: '', conflict: '', lesson: '', customLesson: '', ending: 'Hopeful and heartwarming',
  storyFormat: 'Standalone story', narration: 'Third-person narrator', plot: 'Problem-solving adventure', tone: 'Warm and heartwarming', vocabulary: 'Simple, familiar vocabulary', readingLevel: 'Read-aloud', dialogue: 'Balanced narration and dialogue',
  appearance: '', personality: '', clothing: '', distinctive: '', relationships: '', consistency: 'Character locked',
  bookSize: '20 × 20 cm square', customSize: '', orientation: 'Square', bleed: '3 mm', safeMargin: '10 mm', textPlacement: 'Text below illustration', illustrationPlacement: 'Illustration panel above text area', pageNumbering: 'Automatic numbering', pageNumberPosition: 'Bottom right', footerSpace: 'Small',
  illustrationStyle: 'Soft watercolor', palette: 'Warm natural woodland palette', lighting: 'Soft, gentle natural lighting', backgroundDetail: 'Moderate detail, uncluttered', composition: 'Clear focal point with child-friendly framing', customStyle: '', negativePrompt: 'No extra characters, no inconsistent clothing, no distorted anatomy, no watermarks, no logos, no unrequested lettering or text.'
};
const quickCreateInstruction = `You are an expert children's picture-book author, early-years learning designer and story editor. Using the supplied project brief, produce ONLY STAGE 1: STORY CONCEPT & TITLES. Provide three distinct age-appropriate title options; recommend one and explain why; write a concise synopsis; state the central emotional promise; identify the central story question and the simple problem the protagonist will try to solve. Do not write the manuscript, storyboard or illustration prompts yet. Preserve every supplied name and detail exactly. Identify assumptions clearly. End by asking the creator to review and approve this stage.`;

function buildBrief(f) {
  const pages = f.pages === 'Custom length' ? (f.customPages || '20') : (f.pages || '10 story pages').replace(' story pages', '');
  return `PROJECT BRIEF\nWorking title: ${f.title || '[Not supplied: propose options]'}\nTarget age: ${f.age}\nStory language: ${f.language === 'Custom language' ? (f.customLanguage || 'Custom language not specified') : f.language}\nStory length: ${pages} interior story pages, plus a separate cover\nTheme / genre: ${f.theme === 'Other (custom)' ? (f.customTheme || '[Custom theme not supplied]') : (f.theme || '[Develop a suitable theme and identify it as an assumption]')}\nMain character: ${f.characterType === 'Other (custom)' ? (f.customCharacter || '[Custom character not supplied]') : f.characterType}${f.character ? `; creator's character idea: ${f.character}` : ''}\nSupporting characters: ${f.supportingCharacters || 'Add only if the story needs them'}\nSetting / world: ${f.setting || '[Create a vivid, coherent setting and identify it as an assumption]'}\nMain problem / adventure: ${f.conflict || '[Create a simple, age-appropriate solvable problem and identify it as an assumption]'}\nMoral / learning message: ${f.lesson === 'Other (custom)' ? (f.customLesson || '[Custom learning message not supplied]') : (f.lesson || '[Choose a meaningful, non-preachy lesson and identify it as an assumption]')}\nDesired ending: ${f.ending}\nBook format: ${f.storyFormat}\nNarration: ${f.narration}\nPlot structure: ${f.plot}\nEmotional tone: ${f.tone}\nVocabulary: ${f.vocabulary}\nReading experience: ${f.readingLevel}\nDialogue: ${f.dialogue}\n\nLANGUAGE AND TEXT RULES
- Write all story content in the selected story language: title options, synopsis, manuscript, dialogue, storyboard text, cover wording and creator-facing production notes.
- Selected story language: ${f.language === 'Custom language' ? (f.customLanguage || 'Custom language not specified') : f.language}.
- Use natural, fluent, age-appropriate wording. Do not translate word-for-word if that produces unnatural language.
- If Bilingual: English + Bahasa Indonesia is selected, provide both language versions clearly and consistently, preserving the same meaning, story events, emotional tone and page structure.
- Keep character names, proper nouns and creator-approved terms unchanged unless explicitly asked to translate them.
- The approved manuscript must be repeated verbatim in the storyboard in the selected language or languages.
- Keep the selected language consistent across all six production stages.
- For a custom language, use the supplied language throughout and flag any wording that requires native-speaker review.

CHARACTER DESIGN AND CONTINUITY
Physical appearance: ${f.appearance || '[Define precise, repeatable physical traits]'}\nPersonality: ${f.personality || '[Define 3–5 consistent traits]'}\nClothing / accessories: ${f.clothing || '[Specify fixed clothing or state none]'}\nDistinctive features: ${f.distinctive || '[Specify memorable identifying details]'}\nRelationships: ${f.relationships || '[Establish clear relationships]'}\nConsistency level: ${f.consistency}\nPreserve all customer-supplied names, spellings, traits and choices exactly. Never rename a character or silently change a locked decision.\n\nBOOK AND PRINT SPECIFICATIONS\nTrim size: ${f.bookSize === 'Custom size (describe below)' ? (f.customSize || 'Custom dimensions not yet supplied') : f.bookSize}\nOrientation: ${f.orientation}\nBleed: ${f.bleed}\nSafe margin: ${f.safeMargin}\nText placement: ${f.textPlacement}\nIllustration layout: ${f.illustrationPlacement}\nPage numbering: ${f.pageNumbering}\nPage number position: ${f.pageNumberPosition}\nReserved footer space: ${f.footerSpace}\nTreat the cover as separate, not as an interior story page. ${f.pageNumbering.startsWith('Automatic') ? `Reserve a clean footer zone (${f.footerSpace.toLowerCase()}) at ${f.pageNumberPosition.toLowerCase()} on every interior story page for automatic numbering during final layout. Keep characters, focal action and important objects out of that zone. Never generate page numbers in artwork.` : 'Do not include page numbers or a dedicated numbering footer.'}\nBleed and safe margins must be applied in final layout/export, not merely assumed to exist in image prompts.\n\nILLUSTRATION ART DIRECTION\nStyle: ${f.illustrationStyle}${f.customStyle ? `; additional direction: ${f.customStyle}` : ''}\nColor palette: ${f.palette}\nLighting / atmosphere: ${f.lighting}\nBackground detail: ${f.backgroundDetail}\nComposition: ${f.composition}\nNegative prompt: ${f.negativePrompt}\nUse one cohesive art direction across cover and all interior pages. No unrequested text, letters, words, captions, speech bubbles, logos, watermarks, signatures or page numbers inside illustrations.`;
}
function Field({ label, value, onChange, options, placeholder, multiline = false, hint }) {
  return <label className="ml-field"><span>{label}</span>{options ? <select value={value} onChange={e => onChange(e.target.value)}>{options.map(v => <option key={v}>{v}</option>)}</select> : multiline ? <textarea rows="2" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}/> : <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />}{hint && <small>{hint}</small>}</label>;
}
function Section({ number, title, subtitle, children, open = false }) {
  return <details className="ml-form-section" open={open}><summary><span className="ml-section-number">{number}</span><span className="ml-section-title"><strong>{title}</strong><small>{subtitle}</small></span><ChevronDown size={17}/></summary><div className="ml-section-fields">{children}</div></details>;
}
export default function StorybookWorkflow({ onGenerate, trialBusy = false, trialStatusText = '', generationMessage = '' }) {
  const [form, setForm] = useState(() => { try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY + '-brief') || '{}'); return { ...defaults, ...saved, pageNumbering: saved.pageNumbering === 'No page numbers' ? 'No page numbers' : 'Automatic numbering', pageNumberPosition: saved.pageNumberPosition || 'Bottom right' }; } catch { return defaults; } });
  const [quickPrompt, setQuickPrompt] = useState(() => { try { return localStorage.getItem(STORAGE_KEY + '-quick-prompt') || ''; } catch { return ''; } });
  const [quickResult, setQuickResult] = useState(() => { try { return localStorage.getItem(STORAGE_KEY + '-quick-result') || ''; } catch { return ''; } });
  const [copied, setCopied] = useState(false);
  const [showBrief, setShowBrief] = useState(true);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY + '-brief', JSON.stringify(form));
      localStorage.setItem(STORAGE_KEY + '-quick-prompt', quickPrompt);
      localStorage.setItem(STORAGE_KEY + '-quick-result', quickResult);
    } catch {}
  }, [form, quickPrompt, quickResult]);
  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
  const everythingPrompt = `${quickCreateInstruction}\n\n${buildBrief(form)}\n\nCreate the complete six-stage production package in sequence: Stage 1 concept and titles; Stage 2 story architecture and Character Bible; Stage 3 exact page-by-page manuscript; Stage 4 storyboard repeating manuscript text verbatim; Stage 5 separate cover plus exactly one prompt per interior page; Stage 6 final continuity and quality-control audit. Use each stage's approved decisions as the source of truth for the next. Preserve supplied names and details exactly. Clearly label assumptions. Keep the cover separate from the requested interior page count. Do not put unrequested text inside illustrations.`;
  const copy = async text => { try { await navigator.clipboard.writeText(text); setCopied(true); window.setTimeout(() => setCopied(false), 1500); } catch { window.alert('Please select the text and copy it manually.'); } };
  const reset = () => {
    if (window.confirm('Start a new Storybook project? This clears the saved brief, prepared prompt and pasted response in this browser.')) {
      setForm(defaults);
      setQuickPrompt('');
      setQuickResult('');
      localStorage.removeItem(STORAGE_KEY + '-brief');
      localStorage.removeItem(STORAGE_KEY + '-quick-prompt');
      localStorage.removeItem(STORAGE_KEY + '-quick-result');
      localStorage.removeItem(STORAGE_KEY + '-outputs');
      localStorage.removeItem(STORAGE_KEY + '-approved');
    }
  };
  const field = (key, label, options, placeholder, multiline, hint) => <Field key={key} label={label} value={form[key]} onChange={v => update(key, v)} options={options} placeholder={placeholder} multiline={multiline} hint={hint}/>;
  return <div className="ml-storybook-v22">
    <div className="ml-v22-intro"><div><div className="ml-v22-eyebrow">STORYBOOK CREATION</div><h2>Let's make a storybook.</h2><p>Build your complete storybook package from one project brief.</p></div><button className="ml-v22-plain" onClick={reset}>New project</button></div>
    <section className="ml-brief-card"><button className="ml-brief-toggle" onClick={() => setShowBrief(v => !v)}><span><strong>01 · Project brief & book settings</strong><small>Enter your story idea, characters, print specifications and illustration direction.</small></span><span className="ml-brief-toggle-right">{showBrief ? 'Collapse' : 'Edit brief'} <ChevronDown size={16}/></span></button>
      {showBrief && <div className="ml-brief-content">
        <Section number="01" title="Story foundation" subtitle="The idea, world, characters and heart of the story" open>
          {field('title','Story idea or working title',null,'e.g. Finnie and the Missing Butterfly')}
          {field('age','Target age',['2–3 years','3–5 years','5–7 years','7–9 years'])}
          {field('language','Story language',['English','Bahasa Indonesia','Bilingual: English + Bahasa Indonesia','Custom language'])}
          {form.language === 'Custom language' && field('customLanguage','Enter story language',null,'e.g. Spanish, Mandarin Chinese')}
          {field('pages','Interior story length',['6 story pages','10 story pages','12 story pages','16 story pages','20 story pages','Custom length'])}
          {form.pages === 'Custom length' && <label className="ml-field"><span>Number of story pages</span><input type="number" min="1" max="40" value={form.customPages} onChange={e => update('customPages', e.target.value)} placeholder="e.g. 24"/><small>Enter 1–40 interior pages. The cover is separate.</small></label>}
          {field('theme','Theme or genre',['Animals and friendship','Adventure and exploration','Fairy tales and magic','Everyday life','Bible stories','Learning and discovery','Feelings and growing up','Other (custom)'])}
          {form.theme === 'Other (custom)' && field('customTheme','Your custom theme',null,'Describe your theme')}
          {field('characterType','Main character type',['Friendly animal','Child','Fantasy character','Bible character','Group of friends','Other (custom)'])}
          {form.characterType === 'Other (custom)' && field('customCharacter','Describe your main character',null,'Who should the main character be?')}
          {field('character','Character name or idea (optional)',null,'e.g. Finnie, a curious little fox')}
          {field('supportingCharacters','Supporting characters (optional)',null,'Names, species and brief roles. Leave blank if the AI should decide.',true)}
          {field('setting','Story setting / world',null,'e.g. A sunny woodland with a stream and old oak trees')}
          {field('conflict','Main problem or adventure',null,'What challenge or discovery moves the story forward?',true)}
          {field('lesson','Story lesson',['Kindness and helping others','Friendship and sharing','Courage and confidence','Honesty and responsibility','Patience and perseverance','Faith and gratitude','Curiosity and discovery','Other (custom)'])}
          {form.lesson === 'Other (custom)' && field('customLesson','Your custom lesson',null,'What should children take away from the story?',true)}
          {field('ending','Desired ending',['Hopeful and heartwarming','Funny and joyful','Calm and reassuring','Surprising but satisfying','Open ending for a series'])}
        </Section>
        <Section number="02" title="Story structure" subtitle="Choose the storytelling approach and reading experience">
          {field('storyFormat','Book format',['Standalone story','Part of a series','Series pilot / first book'])}
          {field('narration','Narration style',['Third-person narrator','First-person narrator','Dialogue-led storytelling'])}
          {field('plot','Plot structure',['Problem-solving adventure','Discovery and exploration','Friendship and cooperation','Gentle everyday story','Imaginative fantasy','Cause and effect'])}
          {field('tone','Emotional tone',['Warm and heartwarming','Funny and playful','Exciting and adventurous','Gentle and reassuring','Wonder-filled and magical'])}
          {field('vocabulary','Vocabulary',['Very simple, repetitive words','Simple, familiar vocabulary','Growing vocabulary with context clues','Rich descriptive language'])}
          {field('readingLevel','Reading experience',['Read-aloud','Early independent reader','Shared reading with discussion'])}
          {field('dialogue','Dialogue amount',['Minimal dialogue','Balanced narration and dialogue','Dialogue-rich'])}
        </Section>
        <Section number="03" title="Character development" subtitle="Lock the visual identity and personality of every character">
          {field('appearance','Physical appearance',null,'Fur / skin / hair color, eye color, body shape, size and visible traits.',true)}
          {field('personality','Personality traits',null,'e.g. Curious, thoughtful, brave but sometimes shy')}
          {field('clothing','Clothing and accessories',null,'e.g. A teal scarf worn in every scene')}
          {field('distinctive','Distinctive features',null,'e.g. White tail tip, one small freckle beside the left eye')}
          {field('relationships','Character relationships',null,'How the main character knows and relates to supporting characters.',true)}
          {field('consistency','Character consistency',['Standard consistency','Strict visual consistency','Character locked'])}
        </Section>
        <Section number="04" title="Book and print specifications" subtitle="Set page layout, print margins and numbering">
          {field('bookSize','Book size',['20 × 20 cm square','A4 portrait','A4 landscape','A5 portrait','US Letter portrait','Custom size (describe below)'])}
          {field('customSize','Custom dimensions',null,'e.g. 18 × 18 cm, 2400 × 2400 px at 300 DPI')}
          {field('orientation','Orientation',['Square','Portrait','Landscape'])}
          {field('bleed','Bleed',['None','3 mm','5 mm'])}
          {field('safeMargin','Safe margin',['5 mm','10 mm','12 mm','15 mm'])}
          {field('textPlacement','Text placement',['Text below illustration','Text above illustration','Text beside illustration','Text over clear area of illustration','Separate text page and illustration page'])}
          {field('illustrationPlacement','Illustration layout',['Illustration panel above text area','Half-page illustration','Spot illustrations','Two-page spread','Flexible composition per page'])}
          {field('pageNumbering','Page numbering',['Automatic numbering','No page numbers'])}
          {field('pageNumberPosition','Number position',['Bottom right','Bottom center','Bottom left'])}
          {field('footerSpace','Reserved footer space',['Small','Medium','Large'])}
          <p className="ml-print-note">The cover is separate. Bleed and safe margins must be applied during final page layout/export, not just mentioned in image prompts.</p>
        </Section>
        <Section number="05" title="Illustration direction" subtitle="Choose a visual style and keep artwork cohesive">
          {field('illustrationStyle','Illustration style',['Soft watercolor','3D cartoon','Pastel vector','Colored pencil','Gouache painting','Digital storybook','Custom style'])}
          {field('palette','Color palette',['Warm natural woodland palette','Soft pastel palette','Bright playful primary colors','Earthy muted colors','Cool dreamy palette','Custom palette'])}
          {field('lighting','Lighting and atmosphere',['Soft, gentle natural lighting','Warm golden-hour lighting','Bright cheerful daylight','Dreamy magical glow','Cozy indoor lighting'])}
          {field('backgroundDetail','Background detail',['Simple, minimal backgrounds','Moderate detail, uncluttered','Rich, immersive environments'])}
          {field('composition','Composition guidance',null,'e.g. Clear focal point, expressive faces, varied camera angles.',true)}
          {field('customStyle','Custom illustration style (optional)',null,'Add medium, outline, texture or rendering preferences.',true)}
          {field('negativePrompt','Negative prompt / things to avoid',null,'Things the image model must avoid.',true)}
        </Section>
        <div className="ml-brief-save"><CheckCircle2 size={16}/> Your project brief saves automatically in this browser. You can update it any time before preparing your complete storybook prompt.</div>
      </div>}
    </section>
    <section className="ml-quick-card"><div className="ml-stage-heading"><div className="ml-stage-number"><Sparkles size={18}/></div><div><div className="ml-v22-eyebrow">QUICK CREATE</div><h3>Your complete storybook package</h3><p>Prepare one complete instruction for your preferred AI tool. Built-in AI generation will be added in a later phase.</p></div></div><div className="ml-stage-actions"><button className="ml-primary" disabled={trialBusy || Boolean(quickPrompt)} onClick={async () => { if (quickPrompt || (onGenerate && !(await onGenerate()))) return; setQuickPrompt(everythingPrompt); setCopied(false); }}><WandSparkles size={15}/> {quickPrompt ? 'Prompt prepared' : trialBusy ? 'Checking package…' : 'Prepare complete prompt'}</button>{quickPrompt && <button className="ml-secondary" onClick={() => copy(quickPrompt)}><Copy size={14}/> Copy prompt</button>}</div>{trialStatusText && <div className="ml-trial-status">{trialStatusText}</div>}{generationMessage && <div className="ml-generation-message" role="status">{generationMessage}</div>}{quickPrompt && <><textarea className="ml-output-text prompt" readOnly value={quickPrompt}/><label className="ml-field ml-quick-result"><span>Paste the complete AI response here</span><textarea className="ml-output-text result" value={quickResult} onChange={e => setQuickResult(e.target.value)} placeholder="Paste the complete storybook package here for review..."/></label><div className="ml-quick-note">Quick Create reduces the workflow to one prompt and one response transfer for now. It does not yet generate content inside the app.</div></>}</section>
  </div>;
}
