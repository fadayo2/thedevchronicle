/* ═══════════════════════════════════════════════════════════
   THEDEVSCHRONICLE — Main Script
   Data layer designed for direct Supabase replacement
   ═══════════════════════════════════════════════════════════ */
(function(){
'use strict';

var NM=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
var LIMIT=7;

/* ── State ── */
var state={page:1,cat:'home',total:0,featured:null};

/* ── Mock Article Database ── */
/* Replace this entire block with Supabase queries.
   Each article matches expected Supabase row shape:
   { id, title, summary, content, category, created_at, image_url, author, reading_time }
*/
var DB=[
{id:1,title:"AI Coding Assistants Now Handle 40% of Enterprise Code Generation",summary:"New industry data reveals that AI-powered coding tools have taken over nearly half of routine code writing tasks at large technology companies, marking a significant shift in how software is built.",content:"<p class='dc'>New industry data reveals that AI-powered coding tools have taken over nearly half of routine code writing tasks at large technology companies, marking a significant shift in how software is produced. The report, compiled from surveys of over 2,000 engineering teams at companies with more than 500 developers, found that AI assistants now generate or suggest approximately 40% of the code that reaches production environments.</p><p>The findings represent a dramatic acceleration from just 18 months ago, when the same metric stood at 12%. Enterprise adoption has been driven by improvements in context window size, better understanding of large codebases, and integration into existing CI/CD pipelines. However, the report also notes that code quality metrics have remained stable, suggesting the productivity gains come without a corresponding increase in bugs or technical debt.</p>",category:"ai",created_at:"2025-06-25T10:00:00Z",image_url:"https://picsum.photos/seed/tdc-ai-40/900/500.jpg",author:"Sarah Chen",reading_time:"4 min read"},

{id:2,title:"OpenAI Releases Model That Surpasses Human Benchmarks on SWE-Bench",summary:"The latest model achieves a score that exceeds the median human software engineer on real-world GitHub issue resolution, raising urgent questions about the future of the profession.",content:"<p class='dc'>OpenAI has released a new coding-focused model that achieves a score on SWE-Bench Verified surpassing the median performance of human software engineers on the same benchmark. The model resolves real GitHub issues from popular open-source repositories, requiring it to understand existing codebases, navigate dependency graphs, and produce solutions that pass test suites.</p><p>Critics note that SWE-Bench tasks are scoped to individual issues rather than full feature development, and that the model does not participate in design discussions or negotiate requirements. However, the result demonstrates unequivocally that AI coding capability is not plateauing — it is accelerating, with significant implications for engineering teams and hiring strategies.</p>",category:"ai",created_at:"2025-06-25T08:00:00Z",image_url:"https://picsum.photos/seed/tdc-swebench/900/500.jpg",author:"Sarah Chen",reading_time:"5 min read"},

{id:3,title:"Google DeepMind Achieves New Breakthrough in Reasoning Models",summary:"DeepMind's latest research demonstrates a reasoning architecture that significantly outperforms previous models on complex multi-step problem solving tasks.",content:"<p class='dc'>Google DeepMind has published research detailing a new reasoning architecture that achieves state-of-the-art results on multiple multi-step reasoning benchmarks. The approach, which combines chain-of-thought prompting with a novel verification loop, reduces hallucination rates by 60% compared to the previous generation of reasoning models.</p><p>The research comes at a critical moment as the industry debates whether scaling existing architectures is sufficient or whether fundamentally new approaches are needed. DeepMind's results suggest that architectural innovation, not just scale, remains a meaningful driver of capability improvements in AI systems.</p>",category:"ai",created_at:"2025-06-24T14:00:00Z",image_url:null,author:"Sarah Chen",reading_time:"4 min read"},

{id:4,title:"The Ethics of AI-Generated Code: New Legal Challenges Emerge",summary:"As AI tools produce more production code, a growing number of legal disputes are testing the boundaries of intellectual property law in ways the industry never anticipated.",content:"<p class='dc'>Several high-profile legal disputes have emerged in the past quarter, each testing a different aspect of AI-generated code ownership. One case involves a company discovering that a competitor's proprietary algorithm was partially reproduced by an AI tool trained on public repositories. Another involves an open-source maintainer whose exact code patterns appeared in AI-generated output without attribution.</p><p>Legal experts say the resolution will likely come not from a single ruling but from a patchwork of legislation, licensing innovations, and industry norms evolving over years. In the meantime, development teams are advised to apply the same scrutiny to AI-generated code as they would to any third-party dependency.</p>",category:"ai",created_at:"2025-06-24T09:00:00Z",image_url:null,author:"Lina Torres",reading_time:"5 min read"},

{id:5,title:"Anthropic Closes $5B Round to Expand Enterprise AI Offering",summary:"The funding round, one of the largest in AI history, will be used to scale Claude's enterprise deployment and build industry-specific AI solutions.",content:"<p class='dc'>Anthropic has closed a $5 billion funding round led by existing investors, bringing its total valuation to approximately $60 billion. The company says the capital will be used to expand Claude's enterprise deployment infrastructure, build industry-specific AI solutions for healthcare and financial services, and grow its safety research team.</p><p>The round reflects continued investor confidence in the enterprise AI market despite increasing competition. Anthropic says its enterprise customer base has grown 400% in the past year, with average contract values exceeding $1 million annually.</p>",category:"ai",created_at:"2025-06-23T11:00:00Z",image_url:"https://picsum.photos/seed/tdc-anthropic/900/500.jpg",author:"Lina Torres",reading_time:"3 min read"},

{id:6,title:"AI-Powered Debugging Tools Reduce Production Incidents by 35%",summary:"Companies deploying AI-driven debugging and monitoring tools report significant reductions in mean time to resolution and overall incident volume.",content:"<p class='dc'>A study of 150 enterprise engineering teams that deployed AI-powered debugging tools over the past year found a 35% reduction in production incidents and a 50% reduction in mean time to resolution. The tools use pattern matching across historical incident data to automatically identify root causes and suggest fixes.</p><p>The findings are driving increased investment in AI observability platforms, with the sector seeing a 280% increase in venture funding compared to the previous year. However, security researchers warn that granting AI tools deep access to production systems introduces new attack surfaces that must be carefully managed.</p>",category:"ai",created_at:"2025-06-22T10:00:00Z",image_url:null,author:"Sarah Chen",reading_time:"4 min read"},

{id:7,title:"Open Source AI Models Close Performance Gap with Proprietary Alternatives",summary:"The latest wave of open-source large language models has narrowed the capability gap with proprietary systems to single-digit percentages on most benchmarks.",content:"<p class='dc'>The release of several high-performing open-source models has narrowed the performance gap with proprietary alternatives to less than 5% on most standard benchmarks. The models, developed by community-led efforts and backed by a mix of academic institutions and corporate sponsors, are available for commercial use with minimal restrictions.</p><p>The development has significant implications for enterprises that have been reluctant to send proprietary code to third-party AI APIs. With open-source models approaching parity, companies can now run capable AI assistants entirely within their own infrastructure, addressing data privacy and compliance concerns that have slowed enterprise adoption.</p>",category:"ai",created_at:"2025-06-21T09:00:00Z",image_url:null,author:"Lina Torres",reading_time:"4 min read"},

{id:8,title:"Major Tech Companies Form Coalition for AI Safety Standards",summary:"A group of leading technology firms have established a new coalition to develop shared safety standards for AI systems deployed in critical infrastructure.",content:"<p class='dc'>Eight major technology companies have announced the formation of the AI Safety Standards Coalition, a joint effort to develop and publish shared safety benchmarks and deployment guidelines for AI systems used in critical infrastructure. The coalition plans to release its first set of standards by the end of the year.</p><p>The initiative has been welcomed by regulators who have been calling for industry self-regulation as a complement to emerging government frameworks. However, some AI safety researchers caution that voluntary standards without enforcement mechanisms may be insufficient to address the most consequential risks posed by advanced AI systems.</p>",category:"ai",created_at:"2025-06-20T14:00:00Z",image_url:null,author:"Sarah Chen",reading_time:"4 min read"},

{id:9,title:"New Study Reveals AI Impact on Junior Developer Productivity",summary:"Research from MIT finds that AI coding tools disproportionately benefit junior developers, narrowing the productivity gap with senior engineers by up to 40%.",content:"<p class='dc'>A controlled study conducted by MIT researchers found that junior developers using AI coding assistants showed a 40% reduction in the productivity gap with their senior counterparts. The study tracked 300 developers across multiple companies over a six-month period, measuring code output, bug rates, and task completion times.</p><p>While the findings suggest AI tools can accelerate skill development, researchers caution that the long-term effects on learning and expertise formation remain unclear. If junior developers rely on AI for tasks that build foundational understanding, they may plateau at a lower level of expertise than their predecessors.</p>",category:"ai",created_at:"2025-06-19T10:00:00Z",image_url:null,author:"Sarah Chen",reading_time:"4 min read"},

{id:10,title:"React 20 Introduces Native Compiler, Promises 10x Build Performance",summary:"The latest React release includes a Rust-based compiler that dramatically reduces build times and eliminates the need for manual memoization in most applications.",content:"<p class='dc'>Meta has released React 20, the most significant update to the library in years, headlined by a Rust-based compiler that promises up to 10x improvements in build performance. The compiler automatically optimizes re-renders, eliminating the need for useMemo, useCallback, and React.memo in the vast majority of use cases.</p><p>Early adopters report that the compiler reduces bundle sizes by 15-30% on average and cuts development build times from minutes to seconds. The release also includes improved server component support and a new streaming SSR architecture that reduces time-to-first-byte by up to 60%.</p>",category:"web",created_at:"2025-06-25T09:00:00Z",image_url:"https://picsum.photos/seed/tdc-react20/900/500.jpg",author:"David Kim",reading_time:"5 min read"},

{id:11,title:"Edge Computing Adoption Surges Among Top Web Applications",summary:"A new survey finds that 65% of the top 1,000 web applications now run at least some logic at the edge, up from 22% a year ago.",content:"<p class='dc'>The adoption of edge computing for web applications has tripled in the past year, according to a comprehensive survey of the top 1,000 web applications by traffic. Sixty-five percent now run at least some server-side logic at the edge, using platforms like Cloudflare Workers, Vercel Edge Functions, and Deno Deploy.</p><p>The primary driver is latency reduction. Applications reporting edge adoption measured an average 45% improvement in time-to-first-byte and a 30% reduction in overall page load times. The shift is also changing how developers think about application architecture, with state management and data fetching patterns being redesigned for edge-first deployment.</p>",category:"web",created_at:"2025-06-24T10:00:00Z",image_url:null,author:"David Kim",reading_time:"4 min read"},

{id:12,title:"WebAssembly 2.0 Specification Officially Finalized by W3C",summary:"The W3C has formally ratified the WebAssembly 2.0 specification, bringing garbage collection, component model support, and improved threading to the web platform.",content:"<p class='dc'>The World Wide Web Consortium has officially ratified the WebAssembly 2.0 specification, marking a major milestone for the technology. The updated spec includes garbage collection support that enables languages like Java and Kotlin to compile directly to WASM without manual memory management, a standardized component model for reusable WASM modules, and improved shared memory threading.</p><p>Browser vendors have already begun shipping implementations, with Chrome, Firefox, and Safari all supporting the core 2.0 features. The ratification is expected to accelerate WASM adoption beyond its current strongholds in gaming and media processing into enterprise application domains.</p>",category:"web",created_at:"2025-06-23T09:00:00Z",image_url:null,author:"David Kim",reading_time:"4 min read"},

{id:13,title:"The State of Server Components: What Changed After Two Years",summary:"Two years after widespread adoption, server components have quietly reshaped how teams structure frontend applications — but not in the way anyone predicted.",content:"<p class='dc'>Server components have been in production long enough for clear patterns to emerge, and the reality is more nuanced than the initial hype suggested. The most impactful change is cognitive rather than technical: the default question when building UI shifted from 'how do I make this interactive?' to 'does this need to be interactive?', reducing client-side JavaScript by 30-50% at adopting companies.</p><p>However, the transition has not been without friction. Teams report that the mental model requires significant adjustment, debugging server-rendered components is more complex than traditional approaches, and the ecosystem of compatible libraries is still maturing. The pattern that emerged as most successful is not full server-component architecture but a hybrid approach where static content renders on the server and interactive islands use client components.</p>",category:"web",created_at:"2025-06-22T11:00:00Z",image_url:null,author:"David Kim",reading_time:"5 min read"},

{id:14,title:"Bun 2.0 Challenges Node.js Dominance in Backend Runtime Space",summary:"The latest Bun release introduces native S3 support, improved Node.js compatibility, and performance benchmarks that significantly outpace the competition.",content:"<p class='dc'>Bun 2.0 has been released with a focus on backend and infrastructure use cases that position it as a direct competitor to Node.js for production server workloads. The release includes native S3 and cloud storage support, a significantly improved Node.js compatibility layer, and benchmarks showing 2-3x performance improvements on typical API workloads.</p><p>The Bun team reports that its npm package compatibility now exceeds 98%, addressing the primary barrier to enterprise adoption. Several high-profile companies have reported migrating production services from Node.js to Bun, citing reduced infrastructure costs and improved request throughput.</p>",category:"web",created_at:"2025-06-21T10:00:00Z",image_url:null,author:"David Kim",reading_time:"4 min read"},

{id:15,title:"Major Frameworks Converge on Signals-Based Reactivity Model",summary:"React, Vue, Angular, and Solid have all adopted or announced plans to adopt signals-based reactivity, marking a rare industry consensus.",content:"<p class='dc'>In a rare moment of framework consensus, the four major frontend frameworks have converged on signals as the primitive reactivity model. React's compiler effectively implements signals under the hood, Vue has shipped its reactivity transform, Angular has adopted signals as a core primitive, and Solid has been signals-based from its inception.</p><p>The convergence means that developers switching between frameworks will encounter increasingly familiar reactivity patterns, reducing the cognitive cost of framework choice. Industry analysts suggest this could eventually lead to a shared reactivity standard that framework-agnostic libraries could target.</p>",category:"web",created_at:"2025-06-20T09:00:00Z",image_url:null,author:"David Kim",reading_time:"4 min read"},

{id:16,title:"AI-Native Dev Platform Raises $200M Series C at $2B Valuation",summary:"The startup, which builds AI-first development environments, has secured one of the largest funding rounds in the developer tools space this year.",content:"<p class='dc'>An AI-native development platform has raised a $200 million Series C round at a $2 billion valuation, making it one of the most valuable private developer tools companies. The platform replaces traditional IDEs with an AI-driven environment where developers describe intended changes in natural language and the system generates, tests, and deploys code.</p><p>The company reports 40,000 active teams, including engineering departments at three of the five largest technology companies. The funding will be used to expand support for additional programming languages and build enterprise-specific features including compliance controls and audit logging.</p>",category:"startups",created_at:"2025-06-25T07:00:00Z",image_url:"https://picsum.photos/seed/tdc-startup-ai/900/500.jpg",author:"Rachel Nguyen",reading_time:"4 min read"},

{id:17,title:"Why Startups Are Abandoning Microservices for Modular Monoliths",summary:"A growing number of well-funded startups are choosing modular monoliths over microservices, citing operational simplicity and faster time to market.",content:"<p class='dc'>After nearly a decade of microservices being the default architectural advice for ambitious startups, a significant number of well-funded companies are choosing modular monoliths instead. The trend is driven by a growing recognition that distributed systems introduce operational complexity that early-stage teams are rarely prepared to handle.</p><p>The new consensus is not anti-microservices but pro- pragmatism: start with a monolith, extract services when you have the scale and team to justify the complexity. Founders report that modular monoliths allow them to move 2-3x faster in the first two years while maintaining clean boundaries that make future extraction straightforward when the time comes.</p>",category:"startups",created_at:"2025-06-24T08:00:00Z",image_url:null,author:"Rachel Nguyen",reading_time:"4 min read"},

{id:18,title:"Developer Tools Startup Reaches Unicorn Status After Latest Round",summary:"A developer experience platform focused on AI-assisted code review has raised $80 million, pushing its valuation past the $1 billion mark.",content:"<p class='dc'>A developer tools startup specializing in AI-assisted code review has raised an $80 million Series B round, reaching unicorn status less than two years after its public launch. The platform uses large language models to perform automated code review, catching bugs, security vulnerabilities, and style inconsistencies before human reviewers see the code.</p><p>The company reports that its platform now reviews over 2 million pull requests per month across 5,000 organizations. The funding will be used to expand beyond code review into automated testing, documentation generation, and onboarding assistance.</p>",category:"startups",created_at:"2025-06-23T10:00:00Z",image_url:null,author:"Rachel Nguyen",reading_time:"3 min read"},

{id:19,title:"Cloud Cost Optimization Startup Saves Enterprise Customers $50M",summary:"An infrastructure cost optimization platform reports that its customers have collectively saved over $50 million in cloud spending through AI-driven resource management.",content:"<p class='dc'>A cloud cost optimization startup has reported that its enterprise customers have collectively saved more than $50 million in cloud spending over the past year. The platform uses machine learning to analyze usage patterns and automatically right-size infrastructure, identify unused resources, and recommend reserved instance purchases.</p><p>The company says the average customer reduces their cloud bill by 28% within the first 90 days of deployment. With cloud costs remaining one of the fastest-growing line items in enterprise IT budgets, the startup is seeing surging demand, with its customer base growing 300% year-over-year.</p>",category:"startups",created_at:"2025-06-22T09:00:00Z",image_url:null,author:"Rachel Nguyen",reading_time:"3 min read"},

{id:20,title:"Y Combinator Latest Batch Shows Definitive Shift to AI Infrastructure",summary:"Over 60% of the latest YC batch are building AI infrastructure or AI-powered developer tools, marking a dramatic shift from previous cohorts.",content:"<p class='dc'>More than 60% of the companies in Y Combinator's latest batch are building AI infrastructure or AI-powered developer tools, a dramatic increase from roughly 15% just two years ago. The batch includes companies working on AI model training infrastructure, AI-native databases, automated testing platforms, and AI-powered DevOps tools.</p><p>YC partners say the shift reflects where the market is directing capital and talent. While consumer AI applications dominated previous batches, the current cohort is focused on the pick-and-shovel layer — the infrastructure that other AI companies will build upon. Several batch companies report already having significant revenue before demo day.</p>",category:"startups",created_at:"2025-06-21T08:00:00Z",image_url:null,author:"Rachel Nguyen",reading_time:"4 min read"},

{id:21,title:"Stack Overflow Survey Reveals Major Shift in Developer Preferences",summary:"The annual developer survey shows AI tools overtaking traditional IDEs as the most valued development tool, while interest in new frameworks declines.",content:"<p class='dc'>Stack Overflow's annual developer survey reveals that AI coding assistants have overtaken traditional IDEs as the most valued development tool, with 72% of respondents naming an AI tool as their most important daily tool compared to 65% for their primary IDE. The survey also shows a marked decline in interest in learning new frameworks, with developers prioritizing depth in existing tools over breadth.</p><p>The findings reflect a broader shift in developer priorities from accumulation of technical knowledge to optimization of existing workflows. Remote work preference remains high at 68%, though the percentage has declined slightly from last year's 74%, suggesting a gradual normalization of hybrid work arrangements.</p>",category:"developers",created_at:"2025-06-25T06:00:00Z",image_url:null,author:"James Park",reading_time:"4 min read"},

{id:22,title:"Rust Adoption in Enterprise Backends Grows 340% Year-Over-Year",summary:"Industry data shows Rust moving from experimental to production-critical in enterprise environments, driven by reliability and performance requirements.",content:"<p class='dc'>Rust adoption in enterprise backend systems has grown 340% year-over-year according to multiple industry surveys, with the language moving firmly from experimental to production-critical status at major companies. The primary driver is not raw performance but operational reliability — Rust services exhibit dramatically lower failure rates due to memory safety guarantees.</p><p>The talent bottleneck remains the biggest obstacle, but enterprises are addressing it through internal training programs and a growing acceptance that the upfront investment in learning Rust pays dividends in reduced operational burden. Several companies report that Rust services, once deployed, require 60-80% less ongoing maintenance than equivalent Go or Java services.</p>",category:"developers",created_at:"2025-06-24T07:00:00Z",image_url:"https://picsum.photos/seed/tdc-rust-ent/900/500.jpg",author:"James Park",reading_time:"4 min read"},

{id:23,title:"The Hidden Cost of Technical Debt in Fast-Growing Companies",summary:"New research quantifies the compounding cost of technical debt, finding that it can consume up to 40% of engineering capacity at scale-up stage companies.",content:"<p class='dc'>Research from a leading engineering consultancy has quantified the cost of technical debt at scale-up stage companies, finding that it can consume up to 40% of total engineering capacity. The study analyzed 50 companies between Series B and Series D, measuring the proportion of engineering time spent on unplanned work caused by accumulated debt.</p><p>The research identified a clear correlation: companies that deferred architectural improvements during their growth phase spent proportionally more time on remediation later. The most successful companies dedicated 15-20% of every sprint to proactive debt reduction, a practice that correlated with 2x faster feature development in subsequent quarters.</p>",category:"developers",created_at:"2025-06-23T08:00:00Z",image_url:null,author:"James Park",reading_time:"4 min read"},

{id:24,title:"GitHub Reports Record Open Source Contribution Rates in 2025",summary:"GitHub's annual Octoverse report shows a 45% increase in open source contributions, driven by AI-assisted development and expanding contributor base.",content:"<p class='dc'>GitHub's Octoverse report for 2025 shows a 45% increase in open source contributions compared to the previous year, the largest year-over-year increase in the platform's history. The report attributes much of the growth to AI-assisted development lowering the barrier to contribution, with first-time contributors up 80%.</p><p>The report also highlights a geographic shift, with contributions from Southeast Asia and Africa growing at twice the global rate. GitHub notes that AI coding tools have made it significantly easier for developers whose primary language is not English to contribute to English-language projects, expanding the global contributor base.</p>",category:"developers",created_at:"2025-06-22T08:00:00Z",image_url:null,author:"James Park",reading_time:"4 min read"},

{id:25,title:"Developer Experience Platforms Become the New Hiring Battleground",summary:"Top tech companies are increasingly competing on developer experience infrastructure as a key differentiator in talent acquisition.",content:"<p class='dc'>A growing number of technology companies are investing heavily in developer experience platforms as a competitive advantage in hiring, according to a new industry report. The report found that companies with highly rated internal developer platforms attracted 35% more senior engineer applicants than competitors with comparable compensation but poorer development infrastructure.</p><p>The trend marks a shift from competing primarily on salary and equity to competing on the quality of the daily development experience. Companies are investing in fast build systems, unified internal platforms, and AI-powered development assistants as recruitment tools, recognizing that senior engineers increasingly evaluate potential employers based on how much friction they will face in their daily work.</p>",category:"developers",created_at:"2025-06-21T07:00:00Z",image_url:null,author:"James Park",reading_time:"4 min read"}
];

/* ── Data Access Layer ── */
/* Replace these two functions with Supabase queries.
   
   SUPABASE IMPLEMENTATION:

   async function fetchArticles(page, category) {
       let query = supabase
           .from('articles')
           .select('*')
           .order('created_at', { ascending: false });
       
       if (category && category !== 'home') {
           query = query.eq('category', category);
       }
       
       const offset = (category === 'home')
           ? 1 + (page - 1) * LIMIT
           : (page - 1) * LIMIT;
       
       const { data, count } = await query
           .range(offset, offset + LIMIT - 1);
       
       return { articles: data, total: count - (category === 'home' ? 1 : 0) };
   }

   async function fetchFeatured() {
       const { data } = await supabase
           .from('articles')
           .select('*')
           .order('created_at', { ascending: false })
           .limit(1)
           .single();
       return data || null;
   }
*/

function sortDB(cat){
    var a=[].concat(DB);
    if(cat&&cat!=='home') a=a.filter(function(x){return x.category===cat});
    a.sort(function(x,y){return new Date(y.created_at)-new Date(x.created_at)});
    return a;
}

async function fetchArticles(page,cat){
    await new Promise(function(r){setTimeout(r,120)});
    var sorted=sortDB(cat);
    var total=sorted.length;
    var offset=(cat==='home')?1+(page-1)*LIMIT:(page-1)*LIMIT;
    var items=sorted.slice(offset,offset+LIMIT);
    return{articles:items,total:total-(cat==='home'?1:0)};
}

async function fetchFeatured(){
    await new Promise(function(r){setTimeout(r,80)});
    var sorted=sortDB('home');
    return sorted[0]||null;
}

/* ── Helpers ── */
function fmtDate(iso){
    var d=new Date(iso);
    return d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
}
function catLabel(c){
    var m={ai:'Artificial Intelligence',web:'Web Development',startups:'Startups',developers:'Developers'};
    return m[c]||c;
}

/* ── Theme ── */
var html=document.documentElement;
var thBtn=document.getElementById('th-btn');
function setTh(t){
    if(t==='dark'){html.classList.add('dark');html.classList.remove('light')}
    else{html.classList.remove('dark');html.classList.add('light')}
    localStorage.setItem('tdc-theme',t);
    var ov=document.getElementById('ov');
    if(ov&&ov.style.opacity!=='0') ov.style.background=t==='dark'?'#090908':'#f6f3ec';
}
if(thBtn) thBtn.addEventListener('click',function(){setTh(html.classList.contains('dark')?'light':'dark')});

/* ── Date ── */
var hdDate=document.getElementById('hd-date');
if(hdDate) hdDate.textContent=new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});

/* ── Overlay ── */
function initOv(){
    if(NM){var o=document.getElementById('ov');if(o)o.style.display='none';return}
    var o=document.getElementById('ov');if(!o)return;
    requestAnimationFrame(function(){requestAnimationFrame(function(){o.style.opacity='0'})});
    o.addEventListener('transitionend',function(h){o.style.display='none';o.removeEventListener('transitionend',h)});
}

/* ── Mobile Menu ── */
var hamB=document.getElementById('ham-b');
var mob=document.getElementById('mob');
var mobX=document.getElementById('mob-x');
var mls=mob?mob.querySelectorAll('.ml'):[];
function openMob(){if(mob){mob.classList.add('open');document.body.style.overflow='hidden'}}
function closeMob(){if(mob){mob.classList.remove('open');document.body.style.overflow=''}}
if(hamB)hamB.addEventListener('click',openMob);
if(mobX)mobX.addEventListener('click',closeMob);
for(var i=0;i<mls.length;i++) mls[i].addEventListener('click',function(e){e.preventDefault();closeMob();navTo(this.dataset.cat)});

/* ── Navigation ── */
var navAs=document.querySelectorAll('.nav-a');
function setActiveNav(cat){
    for(var i=0;i<navAs.length;i++){
        if(navAs[i].dataset.cat===cat) navAs[i].classList.add('on');
        else navAs[i].classList.remove('on');
    }
}
function navTo(cat){
    state.cat=cat;
    state.page=1;
    setActiveNav(cat);
    loadPage();
    window.scrollTo({top:0,behavior:'smooth'});
}
for(var i=0;i<navAs.length;i++){
    navAs[i].addEventListener('click',function(e){
        e.preventDefault();
        navTo(this.dataset.cat);
    });
}

/* ── Render Featured ── */
var featSec=document.getElementById('feat-sec');
var featC=document.getElementById('feat-c');
function renderFeatured(art){
    if(!featC)return;
    if(!art){featSec.style.display='none';return}
    featSec.style.display='';
    var h='<div class="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">';
    h+='<div class="lg:col-span-7">';
    h+='<span class="inline-block font-sans text-[8px] sm:text-[9px] tracking-[.28em] uppercase text-mute dark:text-mute-d mb-4 border border-rule dark:border-rule-d px-2.5 py-1">'+catLabel(art.category)+'</span>';
    h+='<h2 class="font-display text-[1.55rem] sm:text-3xl md:text-[2.6rem] lg:text-[2.9rem] font-bold leading-[1.1] tracking-tight cursor-pointer hover:text-mute dark:hover:text-mute-d transition-colors" data-aid="'+art.id+'">'+art.title+'</h2>';
    h+='<p class="mt-5 text-[14px] sm:text-[15px] leading-[1.75] text-ink/55 dark:text-ink-l/50">'+art.summary+'</p>';
    h+='<div class="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-mute dark:text-mute-d font-sans">';
    h+='<span class="font-medium text-ink dark:text-ink-l">'+art.author+'</span>';
    h+='<span class="w-1 h-1 rounded-full bg-mute/40"></span><span>'+art.reading_time+'</span>';
    h+='<span class="w-1 h-1 rounded-full bg-mute/40"></span><span>'+fmtDate(art.created_at)+'</span></div>';
    h+='<a href="#" class="inline-flex items-center gap-2 mt-5 font-sans text-[10px] tracking-[.14em] uppercase lu hover:text-mute dark:hover:text-mute-d transition-colors" data-aid="'+art.id+'">Read Full Story <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg></a>';
    h+='</div>';
    if(art.image_url){
        h+='<div class="lg:col-span-5"><div class="overflow-hidden cursor-pointer" data-aid="'+art.id+'"><img src="'+art.image_url+'" alt="" class="img-e w-full h-auto aspect-[4/3] object-cover"></div></div>';
    }
    h+='</div>';
    featC.innerHTML=h;
    // bind clicks
    var links=featC.querySelectorAll('[data-aid]');
    for(var i=0;i<links.length;i++) links[i].addEventListener('click',function(e){e.preventDefault();openArt(parseInt(this.dataset.aid))});
}

/* ── Render Feed ── */
var feedWrap=document.getElementById('feed-wrap');
var feedLabel=document.getElementById('feed-label');
function renderFeed(articles){
    if(!feedWrap)return;
    if(!articles.length){feedWrap.innerHTML='<p class="font-body text-sm text-mute dark:text-mute-d py-8 text-center">No articles found.</p>';return}
    var h='';
    for(var i=0;i<articles.length;i++){
        var a=articles[i];
        h+='<article class="py-5 sm:py-6 border-b border-rule/50 dark:border-rule-d/50 fi" data-r data-d="'+(i+1)+'" data-aid="'+a.id+'">';
        h+='<div class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mb-2 font-sans text-[9px] tracking-[.12em] uppercase text-mute dark:text-mute-d">';
        h+='<span>'+catLabel(a.category)+'</span><span class="w-1 h-1 rounded-full bg-mute/30"></span><span>'+fmtDate(a.created_at)+'</span></div>';
        h+='<h3 class="fi-h font-display text-[1.05rem] sm:text-[1.15rem] font-semibold leading-snug mb-2">'+a.title+'</h3>';
        h+='<p class="text-[12.5px] sm:text-[13px] leading-[1.7] text-ink/50 dark:text-ink-l/45 mb-3">'+a.summary+'</p>';
        h+='<span class="inline-block font-sans text-[9px] sm:text-[10px] tracking-[.14em] uppercase text-mute dark:text-mute-d lu">Read more &rarr;</span>';
        h+='</article>';
    }
    feedWrap.innerHTML=h;
    // bind clicks
    var items=feedWrap.querySelectorAll('.fi');
    for(var i=0;i<items.length;i++) items[i].addEventListener('click',function(){openArt(parseInt(this.dataset.aid))});
    // scroll reveal
    initReveal();
}

/* ── Render Pagination ── */
var pgC=document.getElementById('pg-c');
function renderPg(){
    if(!pgC)return;
    var pages=Math.ceil(state.total/LIMIT);
    if(pages<=1){pgC.innerHTML='';return}
    var h='';
    // Previous
    h+='<button class="pg-btn font-sans text-[11px] tracking-[.1em] uppercase px-3 py-2" data-pg="prev" '+(state.page<=1?'disabled':'')+'>\u2190 Previous</button>';
    // Page numbers
    for(var i=1;i<=pages;i++){
        var active=i===state.page;
        h+='<button class="pg-btn font-sans text-[12px] w-9 h-9 flex items-center justify-center rounded-full transition-colors '+(active?'bg-ink dark:bg-ink-l text-paper dark:text-paper-d':'hover:bg-rule/50 dark:hover:bg-rule-d/50')+'" data-pg="'+i+'">'+i+'</button>';
    }
    // Next
    h+='<button class="pg-btn font-sans text-[11px] tracking-[.1em] uppercase px-3 py-2" data-pg="next" '+(state.page>=pages?'disabled':'')+'>Next \u2192</button>';
    pgC.innerHTML=h;
    // bind
    var btns=pgC.querySelectorAll('[data-pg]');
    for(var i=0;i<btns.length;i++){
        btns[i].addEventListener('click',function(){
            var v=this.dataset.pg;
            if(v==='prev') state.page=Math.max(1,state.page-1);
            else if(v==='next') state.page++;
            else state.page=parseInt(v);
            loadPage(true);
            var feedTop=document.getElementById('feat-sec');
            if(feedTop) feedTop.scrollIntoView({behavior:'smooth',block:'start'});
        });
    }
}

/* ── Load Page ── */
async function loadPage(paginating){
    if(feedWrap&&!paginating) feedWrap.classList.add('fading');
    
    if(state.cat==='home'){
        var feat=await fetchFeatured();
        state.featured=feat;
        renderFeatured(feat);
        feedLabel.textContent='Latest News';
    } else {
        renderFeatured(null);
        feedLabel.textContent=catLabel(state.cat);
    }

    var res=await fetchArticles(state.page,state.cat);
    state.total=res.total;

    if(feedWrap&&paginating){
        feedWrap.classList.add('fading');
        await new Promise(function(r){setTimeout(r,200)});
    }

    renderFeed(res.articles);
    renderPg();

    if(feedWrap) feedWrap.classList.remove('fading');
}

/* ── Article View ── */
var av=document.getElementById('av');
var avC=document.getElementById('av-c');
var avBack=document.getElementById('av-back');

function openArt(id){
    var art=null;
    for(var i=0;i<DB.length;i++){if(DB[i].id===id){art=DB[i];break}}
    if(!art||!av||!avC)return;
    var h='';
    h+='<span class="font-sans text-[8px] sm:text-[9px] tracking-[.3em] uppercase text-mute dark:text-mute-d border border-rule dark:border-rule-d px-2.5 py-1 inline-block mb-5">'+catLabel(art.category)+'</span>';
    h+='<h1 class="font-display text-2xl sm:text-3xl md:text-4xl font-bold leading-[1.1] tracking-tight mb-5">'+art.title+'</h1>';
    h+='<div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-mute dark:text-mute-d font-sans mb-7 pb-7 border-b border-rule dark:border-rule-d">';
    h+='<span class="font-medium text-ink dark:text-ink-l">'+art.author+'</span>';
    h+='<span class="w-1 h-1 rounded-full bg-mute/40"></span><span>'+art.reading_time+'</span>';
    h+='<span class="w-1 h-1 rounded-full bg-mute/40"></span><span>'+fmtDate(art.created_at)+'</span></div>';
    if(art.image_url){
        h+='<div class="my-8 overflow-hidden"><img src="'+art.image_url+'" alt="" class="img-e w-full h-auto"></div>';
    }
    h+=art.content;
    // Related
    var related=[];
    for(var i=0;i<DB.length;i++){
        if(DB[i].category===art.category&&DB[i].id!==art.id&&related.length<3) related.push(DB[i]);
    }
    if(related.length){
        h+='<div class="mt-12 pt-7 border-t border-rule dark:border-rule-d">';
        h+='<span class="font-sans text-[8px] tracking-[.3em] uppercase text-mute dark:text-mute-d">Related News</span>';
        h+='<div class="mt-4 space-y-3">';
        for(var i=0;i<related.length;i++){
            h+='<a href="#" class="block lu font-display text-base sm:text-lg font-semibold leading-snug hover:text-mute dark:hover:text-mute-d transition-colors" data-rid="'+related[i].id+'">'+related[i].title+'</a>';
        }
        h+='</div></div>';
    }
    avC.innerHTML=h;
    av.classList.add('active');
    document.body.style.overflow='hidden';
    av.scrollTop=0;
    // bind related
    var rls=avC.querySelectorAll('[data-rid]');
    for(var i=0;i<rls.length;i++){
        rls[i].addEventListener('click',function(e){
            e.preventDefault();
            avC.style.opacity='0';
            var rid=parseInt(this.dataset.rid);
            setTimeout(function(){openArt(rid);avC.style.opacity=''},180);
        });
    }
}

function closeArt(){if(av){av.classList.remove('active');document.body.style.overflow=''}}
if(avBack) avBack.addEventListener('click',closeArt);
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeArt();closeMob()}});

/* ── Scroll Reveal ── */
function initReveal(){
    if(NM){var els=document.querySelectorAll('[data-r]');for(var i=0;i<els.length;i++)els[i].classList.add('vis');return}
    var obs=new IntersectionObserver(function(entries){
        for(var i=0;i<entries.length;i++){
            if(entries[i].isIntersecting){entries[i].target.classList.add('vis');obs.unobserve(entries[i].target)}
        }
    },{threshold:0.06,rootMargin:'0px 0px -15px 0px'});
    var els=document.querySelectorAll('[data-r]:not(.vis)');
    for(var i=0;i<els.length;i++) obs.observe(els[i]);
}

/* ── Init ── */
function init(){
    initOv();
    loadPage();
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else init();

})();