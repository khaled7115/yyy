export const LEVELS=['A1','A2','B1','B2','C1','C2'];
export const WORDS=[
{w:'resilient',ipa:'/rɪˈzɪl.i.ənt/',m:'able to recover quickly from difficulty',ex:'She is resilient and bounced back after the setback.',syn:'tough',ant:'fragile'},
{w:'deadline',ipa:'/ˈded.laɪn/',m:'the time by which something must be finished',ex:'The deadline for the report is Friday.',syn:'cutoff',ant:'—'},
{w:'reliable',ipa:'/rɪˈlaɪ.ə.bəl/',m:'able to be trusted to do what is expected',ex:'He is a reliable teammate.',syn:'dependable',ant:'unreliable'},
{w:'overcome',ipa:'/ˌəʊ.vəˈkʌm/',m:'to succeed in dealing with a problem',ex:'We overcame many obstacles.',syn:'conquer',ant:'give in'}];
export const GRAMMAR=[
{q:'She ___ to work every day.',o:['go','goes','going','gone'],a:1,e:'Third person singular takes -s in present simple.'},
{q:'I ___ here since 2020.',o:['live','lived','have lived','am living'],a:2,e:'Present perfect for actions continuing to now.'},
{q:'If I ___ rich, I would travel.',o:['am','was','were','will be'],a:2,e:'Second conditional uses "were".'},
{q:'He suggested ___ early.',o:['to leave','leaving','leave','left'],a:1,e:'"Suggest" is followed by a gerund.'}];
export const PLACEMENT=[...GRAMMAR,
{q:'The report ___ by the team yesterday.',o:['wrote','was written','is writing','has wrote'],a:1,e:'Passive voice, past simple.'},
{q:'Hardly ___ arrived when it started to rain.',o:['I had','had I','I have','did I'],a:1,e:'Inversion after negative adverbs (C1).'}];
export const TOPICS=['Describe your ideal job.','Talk about a challenge you overcame.','Explain how you use technology daily.','Introduce yourself in a job interview.'];
export const PROMPTS=['Write an email asking for a deadline extension.','Describe your daily routine in 80 words.','Write a paragraph about your future career.'];
export const READING={title:'Why Sleep Matters',level:'B1',text:'Sleep is essential for health. During sleep, the brain stores memories and the body repairs itself. Adults need seven to nine hours a night. Students who sleep well usually concentrate better and remember more.',q:{q:'How many hours do adults need?',o:['4–5','7–9','10–12'],a:1}};
