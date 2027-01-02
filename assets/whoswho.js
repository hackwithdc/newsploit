/* newsploit "Who's who": plain-English cards for companies, products and organisations named in the news.
   Each entry: [name or names separated by |, kind, what it is, who uses it / why it matters] */
window.NP_WHO = [
 ["Microsoft 365|Office 365","Product","Microsoft's online bundle of email (Outlook), Word, Excel, Teams and file storage.","Used by most companies for work email and documents, so a break-in can expose everything."],
 ["Microsoft Graph","Technology","The 'service entrance' apps use to read and change a company's Microsoft 365 data: emails, files, users.","Apps get a digital key to it. Steal the key and you can read the company's mail."],
 ["Entra ID|Azure AD|Azure Active Directory","Product","Microsoft's login system: it decides who can sign in to a company's Microsoft accounts and apps.","If attackers control it, they control who gets in."],
 ["Azure","Product","Microsoft's cloud: rented computers, storage and databases in Microsoft's data centres.","Companies run their websites and systems on it."],
 ["Active Directory","Product","Microsoft's older system that keeps a company's list of staff, computers and who can access what.","The 'master key cabinet' inside most office networks."],
 ["Exchange","Product","Microsoft's email server software that companies run themselves.","Holds a company's email; a common attack target."],
 ["Ivanti","Company","A U.S. company that sells IT helpdesk and device-management software.","IT teams use it to handle staff support tickets and manage laptops; it connects deep into company systems."],
 ["ClickDimensions","Company","Marketing software that sends email campaigns from inside Microsoft's business apps.","Needs access to a company's Microsoft account to work."],
 ["ServiceNow","Company","Cloud software big companies use to run IT requests, HR tickets and workflows.","Sits at the centre of how a company's IT works."],
 ["Grafana","Product","A tool that turns data into live charts and dashboards.","Tech teams use it to watch their servers and apps."],
 ["MongoDB","Company","Makes MongoDB, a popular database, and Ops Manager, the control panel to run it.","Many apps store their data in MongoDB."],
 ["Redis","Company","Makes Redis, very fast database software that apps use to store data in memory.","Used behind the scenes by huge numbers of websites."],
 ["ScyllaDB|Scylla","Company","Makes ScyllaDB, a database, and runs Scylla Cloud, where it hosts databases for customers.","A breach there can expose its customers' data."],
 ["Jenkins","Product","Free software that automatically builds, tests and releases code.","It stores passwords to many other systems, so it's a prized target."],
 ["GitHub","Company","The website where most of the world's software code is stored and shared. Owned by Microsoft.","Developers, companies and open-source projects keep their code there."],
 ["GitLab","Product","A rival to GitHub that companies and universities can also run themselves.","Holds code and the secrets used to release it."],
 ["Vercel","Company","A company that hosts websites and runs skills.sh, a directory of add-ons for AI coding assistants.","Developers install add-ons from it."],
 ["JFrog","Company","A security and software-supply company that researches malicious code packages.","Often the first to spot fake software packages."],
 ["W3C","Organisation","The World Wide Web Consortium: the group that writes the standards for how web pages work.","Its rules are used by every browser."],
 ["Dicker Data","Company","An Australian distributor that sets up and manages Microsoft cloud accounts for other businesses.","A 'Microsoft partner': it holds admin rights over its customers' accounts."],
 ["Quantum","Company","Quantum Corporation makes data storage products and CatDV, software media teams use to organise video files.","Used by TV, film and video teams."],
 ["CatDV","Product","Quantum's software for organising and searching large video and media libraries.","Used by broadcasters and video teams."],
 ["Movable Type","Product","Software from Six Apart for running blogs and websites, popular in Japan.","Runs many company and news websites."],
 ["WordPress","Product","Free software that runs about four in ten websites on the internet.","Its plugins (add-ons) are a frequent way in for attackers."],
 ["Barracuda","Company","Sells security boxes and services, including email filters that block spam and malware.","Companies put it in front of their email."],
 ["Apple","Company","Makes the iPhone, iPad and Mac.","Its updates often fix bugs attackers already use."],
 ["WhatsApp","Product","Meta's messaging app with over two billion users.","Messages are encrypted end to end."],
 ["Meta","Company","Owns Facebook, Instagram and WhatsApp.",""],
 ["Anthropic","Company","An AI company that makes the Claude AI assistant.",""],
 ["OpenAI","Company","An AI company that makes ChatGPT.",""],
 ["Cloudflare","Company","Protects and speeds up websites. Its 'checking your browser' page is often faked by scammers.","Sits in front of millions of websites."],
 ["Adobe Sign|Adobe Acrobat Sign","Product","Adobe's service for signing documents online.","Fake 'please sign' emails often copy its look."],
 ["Netskope","Company","A security company that inspects web and cloud traffic for businesses and researches attacks.",""],
 ["iVerify","Company","A company that makes tools to detect spyware on phones.",""],
 ["Unit 42","Organisation","The threat research team of Palo Alto Networks, a security company.",""],
 ["Obsidian Security","Company","A company that watches for attacks on cloud apps like Microsoft 365 and Salesforce.",""],
 ["NebuSec","Company","An incident response firm that investigates breaches.",""],
 ["ZeroBEC","Company","A security company focused on business email scams.",""],
 ["Sompo","Company","One of Japan's biggest insurance groups.",""],
 ["USPS|U.S. Postal Service","Organisation","The United States Postal Service.",""],
 ["Voya","Company","A U.S. retirement savings and investment company.",""],
 ["itch.io","Company","An online shop where independent developers sell games.",""],
 ["Storm-3429","Group","Microsoft's codename for the attackers behind the Ivanti break-in. Microsoft names unknown groups 'Storm-' plus a number.",""],
 ["ShinyHunters","Group","A criminal hacking group known for stealing and selling big company databases.",""],
 ["The Cabal","Group","A criminal extortion group that claims data thefts on its own website.",""],
 ["CISA","Organisation","The U.S. Cybersecurity and Infrastructure Security Agency. It keeps the KEV list of bugs attackers are actually using.","Its deadlines are binding on U.S. government agencies; others use them as a 'fix this first' list."],
 ["NIST","Organisation","The U.S. National Institute of Standards and Technology. It writes widely used security standards and frameworks.",""],
 ["ENISA","Organisation","The European Union Agency for Cybersecurity.",""],
 ["CERT-In","Organisation","India's national computer emergency response team. It issues security warnings and incident rules for India.",""],
 ["IAPP","Organisation","The International Association of Privacy Professionals, a group for people who work in privacy.",""],
 ["SANS","Organisation","A training organisation for security professionals. Its NewsBites newsletter adds expert comments to the news.",""],
 ["FBI","Organisation","The U.S. Federal Bureau of Investigation, which investigates cybercrime in the U.S.",""],
 ["Oracle","Company","Makes business databases and software used by large companies.",""],
 ["SAP","Company","Makes software large companies use to run finance, supply chains and HR.",""],
 ["1Password","Company","Makes a password manager app.",""],
 ["Kubernetes|AKS","Technology","Software that runs and manages many app 'containers' across servers. AKS is Microsoft's hosted version.",""],
 ["Okta","Company","Provides login and single sign-on for companies.",""],
 ["Google","Company","Makes Chrome, Android, Gmail and Google Cloud.",""],
 ["PHP","Technology","A programming language many websites are written in, including WordPress.",""],
 ["BIND|PowerDNS|Knot Resolver|Unbound","Product","Programs that answer DNS lookups, turning website names into internet addresses.","Run by internet providers and companies."],
 ["PaperCut", "Product", "Software that runs the printers in a school or office: who can print, how much, and what it costs.", "Many schools, universities and offices use it. Its servers can often be reached from the internet, so attackers can too."],
 ["Trellix|Trellix HX", "Company", "A security company (formerly FireEye and McAfee Enterprise). HX is its tool for watching and protecting company computers.", "Big companies and governments use it, so a hole in it gives attackers deep access."],
 ["KFC Japan", "Company", "The company that runs KFC restaurants and the KFC app in Japan.", "Millions of people use its app for orders and points."],
 ["Yotpo", "Company", "A platform that online shops use for product reviews, loyalty points and marketing emails.", "Many brands share their shoppers' details with it."],
 ["Casio", "Company", "The Japanese maker of watches, calculators and keyboards.", "Runs online stores in Japan, the U.S. and the U.K."],
 ["DigiCert", "Company", "One of the biggest companies issuing website security certificates (the padlock in your browser).", "Its own online shop was skimmed through a third-party script."],
 ["Barnes & Noble", "Company", "A large U.S. bookshop chain with an online store.", "Its checkout loaded a compromised privacy script."],
 ["Sansec", "Company", "A Dutch company that hunts card skimmers on online shops.", "Often the first to spot checkout attacks."],
 ["Guardio|Guardio Labs", "Company", "A security company that makes browser protection and publishes research on web scams.", "Found the PartyLine skimming loader."],
 ["ManageEngine|ManageEngine Endpoint Central", "Product", "IT software for managing and remotely controlling company computers.", "A real tool; criminals install it to control victims' PCs."],
 ["Censys", "Company", "A company that scans the whole internet and maps what is exposed.", "Researchers use it to find attacker servers and exposed systems."],
 ["Hugging Face", "Company", "The biggest website for sharing AI models and datasets.", "Developers download models from it every day, so poisoned uploads matter."],
 ["fal.ai", "Company", "A cloud service that runs AI image and video models for developers.", "Suspected target of test attacks hidden on Hugging Face."],
 ["Proofpoint", "Company", "An email security company that also publishes threat research.", "Tracks many phishing and espionage groups."],
 ["ASIC", "Organisation", "The Australian Securities and Investments Commission, which runs Australia's company register.", "Businesses use its portals to file documents."],
 ["BKA", "Organisation", "Germany's Federal Criminal Police Office.", "Leads takedowns of criminal websites in Germany."],
 ["Eclypsium", "Company", "A security company focused on firmware and network devices like firewalls and VPNs.", "Publishes the monthly InfraTrust report."],
 ["Samba", "Product", "Free software that lets Linux and other systems share files with Windows using SMB.", "Common in offices and storage devices."],
 ["Debian", "Project", "A free, volunteer-run version of Linux, and the base that Ubuntu and Kali are built on.", "Runs a huge share of the world's servers, so a bad package can spread far."],
 ["Ubuntu", "Product", "A popular, easy-to-use version of Linux made by the company Canonical, built on Debian.", "Common on servers, cloud machines and developer laptops."],
 ["Kali Linux|Kali", "Product", "A version of Linux built for security testing, packed with hacking tools.", "Used by penetration testers and students learning ethical hacking."],
 ["Anacron", "Technology", "A small Linux program that runs scheduled jobs, even if the computer was off at the planned time.", "Runs quietly in the background with full admin rights."],
 ["Coinbase", "Company", "One of the biggest U.S. apps and websites for buying, selling and storing cryptocurrency.", "Holds money for millions of people, so attacks and scams around it are common."],
 ["Adminer", "Product", "A one-file web page for managing databases like MySQL and PostgreSQL in a browser.", "Often left on web servers by developers, where anyone can find its login page."],
 ["Docker", "Technology", "A way to package software so it runs the same on any server, in 'containers'.", "Teams download ready-made images; an outdated image means outdated software."],
 ["Eclipse Adoptium|Adoptium|Temurin", "Project", "An Eclipse Foundation project that publishes Temurin, free and widely used builds of Java.", "Many companies download Java from it, so a tampered download could reach lots of systems."],
 ["SafeDep", "Company", "A security company that watches open-source software supply chains for risky changes.", "It reported Adoptium's leaked keys."],
 ["Lazarus Group|Lazarus", "Group", "A hacking group linked to the North Korean government.", "Known for stealing crypto and spying on companies, often with fake job offers."],
 ["Gen Digital", "Company", "The company behind Norton, Avast and AVG antivirus.", "Its researchers track malware worldwide."],
 ["wolfSSL", "Product", "A small security library that encrypts connections, popular in devices and embedded systems.", "Built into many products, so its bugs need finding inside other software."],
 ["nginx", "Product", "Very popular web server software that delivers websites and passes traffic to apps.", "Runs a large share of the world's websites."],
 ["Calif", "Company", "A security research firm; its AirDrop research was led by Stefan Esser.", "Found the AirDrop certificate flaw Apple fixed in iOS 27.3.1."],
 ["NHG Health", "Organisation", "A public healthcare group that runs hospitals, polyclinics and clinics in central and northern Singapore.", "Holds personal data on a large share of Singapore's patients."],
 ["F5", "Company", "A U.S. company that sells networking and security products that sit in front of websites and apps.", "Big companies route traffic through its gear; it is buying Zenity."],
 ["Zenity", "Company", "A startup that secures AI agents and low-code apps inside companies.", "F5 is buying it for about 700 million dollars."],
 ["Coalition for Health AI|CHAI", "Organisation", "A U.S. group of about 3,000 hospitals, health companies and experts working on safe use of AI in healthcare.", "Published two AI security playbooks for hospitals."],
 ["Marsh", "Company", "One of the world's largest insurance brokers, which helps companies buy insurance, including cyber insurance.", "Its claims data shows how often companies really get hacked."],
 ["Zurich|Zurich Insurance", "Company", "A large Swiss insurance company that sells cyber insurance among much else.", "Pays out when insured companies are hacked."],
 ["Travelers", "Company", "A large U.S. insurance company with a cyber insurance business.", "Sees real breach claims from its customers."],
 ["Nexi", "Company", "A large Italian company that processes card payments for shops and banks across Europe.", "Handles billions of card payments a year, so a breach can touch many card holders."],
 ["Supré", "Company", "An Australian fashion retailer for young women, with shops and an online store.", "Its online checkout was hit by a card skimmer before Christmas 2026."],
 ["Electrolux", "Company", "A Swedish maker of home appliances; it also owns brands like Westinghouse and AEG.", "Five of its Australian online shops were hit by a card skimmer."],
 ["Contact Form 7", "Product", "A very popular WordPress plugin for adding contact forms to a website.", "Its file-upload add-on was a main target in a 351,000-site scan."],
 ["OPNsense", "Product", "Free firewall software that runs on its own device to protect a network.", "An attacker used one at a university as a base for attacks."],
 ["INTERPOL", "Organisation", "The international police organisation that helps police in 196 countries work together.", "Runs joint operations against cross-border online fraud."],
 ["Passpack", "Company", "A password and login management service for small and mid-sized businesses.", "Its CEO wrote the 'boring cybersecurity' commentary."],
 ["Microsoft", "Company", "Makes Windows, Office, the Azure cloud and the Teams and Outlook apps.", "Most offices run on its software, so one flaw can affect a huge number of people."],
 ["Fortinet", "Company", "Makes firewalls and other security boxes that guard company networks.", "These boxes face the internet, so attackers look for holes in them first."],
 ["Cisco", "Company", "One of the biggest makers of network equipment: routers, switches, firewalls and VPNs.", "Its boxes carry the traffic of many companies and internet providers."],
 ["Citrix", "Company", "Makes software that lets staff open their work apps and desktops from anywhere.", "Its NetScaler boxes sit at the edge of company networks, where attackers can reach them."],
 ["Palo Alto Networks", "Company", "A large security company, best known for its firewalls. Its research team is called Unit 42.", "Many big companies use its firewalls to guard their networks."],
 ["AWS|Amazon Web Services", "Company", "Amazon's cloud: rented computers, storage and databases.", "A large share of websites and apps run on it."],
 ["Signal", "Product", "A free messaging app known for strong privacy. Only the people in a chat can read it.", "Journalists, activists and officials use it for sensitive chats."],
 ["Roblox", "Company", "An online platform where people, many of them children, play and make games.", "Its young audience means child safety rules matter a lot."],
 ["LastPass", "Product", "A password manager: it keeps all your passwords behind one master password.", "If someone steals the master password, they can open everything inside."],
 ["FTC|U.S. FTC|Federal Trade Commission", "Organisation", "The U.S. Federal Trade Commission, which protects shoppers and takes companies to court over unfair or misleading behaviour.", ""],
 ["NCSC-NL|Netherlands National Cyber Security Centre", "Organisation", "The Dutch government's cyber security centre. It warns companies in the Netherlands about threats.", ""],
 ["ASD|Australian Signals Directorate", "Organisation", "Australia's cyber security and electronic intelligence agency.", "It tells important services in Australia how to protect themselves."],
 ["Jscrambler", "Company", "A security company that protects the code running on websites, including payment pages.", ""],
 ["The Intercept", "Organisation", "A U.S. news website known for investigative reporting.", "People send it secret tips, so its contact channels are a target."],
 ["Cyber Security Agency of Singapore", "Organisation", "Singapore's national cyber security agency.", ""],
 ["MITRE", "Organisation", "A U.S. non-profit that runs shared security reference lists, including the CVE numbers given to software flaws.", ""],
 ["Verizon DBIR", "Report", "A yearly report by the U.S. phone company Verizon that studies thousands of real breaches.", "Security teams quote it to show how break-ins really happen."],
 ["Epic|Epic Systems", "Company", "A U.S. company whose software runs electronic health records in many hospitals.", "If its systems at a hospital go down, doctors lose access to patient charts."],
 ["Orlando Health", "Organisation", "A non-profit hospital group in Florida, in the United States.", "Was hit by an attack using the ARTEX tool in December 2026."],
 ["Vodafone", "Company", "A large British phone, mobile and internet company that operates in many countries.", "Holds personal and bank details of millions of customers."],
 ["Rogers|Rogers Communications", "Company", "One of Canada's largest phone, internet and TV providers.", "Its support systems hold customer contact and account details."],
 ["Vim", "Product", "A free text editor that runs in a terminal, popular with programmers and Linux users.", "Comes installed on most Linux systems and Macs."],
 ["ICO|Information Commissioner's Office", "Organisation", "The UK's data protection regulator.", "Companies must report serious personal data breaches to it within 72 hours."],
 ["HaloPSA|Halo", "Product", "Help desk, ticketing and billing software from the company Halo.", "Used by IT service providers; companies can run it on their own servers or in Halo's cloud."],
 ["Huntress", "Company", "A security company that watches small and mid-sized businesses' computers for attacks.", "Often one of the first to report new attacks it sees on customers."],
 ["Ansible Galaxy|Ansible", "Product", "Ansible is a Red Hat tool that sets up and manages many servers automatically; Galaxy is its public site for sharing ready-made code.", "Used by IT and cloud teams; a bad package there can reach many companies."],
 ["Red Hat", "Company", "A big open-source software company, owned by IBM, that makes Red Hat Enterprise Linux and Ansible.", "Its software runs in many company data centres and clouds."],
 ["StepSecurity", "Company", "A security company that protects software build pipelines.", "Often investigates attacks on code registries and build tools."],
 ["mailcow", "Product", "Free, open-source software for running your own email server, packaged with Docker.", "Used by small organisations that host their own mail."],
 ["SOGo", "Product", "Open-source webmail, calendar and contacts software.", "Built into mailcow and other self-hosted mail systems."],
 ["Dovecot", "Product", "Widely used open-source software that stores email and lets apps read it.", "Runs behind many mail servers around the world."],
 ["Lantern", "Product", "A free, nonprofit VPN app built to get around internet censorship.", "Used by people in countries that block websites."],
 ["Blackboard", "Product", "An online learning platform for course materials, homework and exams.", "Used by schools and universities in over 70 countries."],
 ["Mistral AI|Mistral", "Company", "A Paris-based AI company that makes chatbots and AI coding tools, including Le Chat and Vibe.", "One of Europe's best-known AI companies."],
 ["Claude Desktop|Claude", "Product", "Anthropic's AI assistant Claude, and its computer app.", "Used by people and companies for writing, coding and research."],
 ["Microsoft Defender for Endpoint|Microsoft Defender", "Product", "Microsoft's security software that companies install on staff devices to block threats.", "Common in companies that use Microsoft 365."],
 ["SonicWall", "Company", "A company that makes firewalls and remote-access devices for businesses.", "Its devices sit at the edge of many company networks, so flaws in them are often attacked."],
 ["Digital Agency", "Organisation", "The Japanese government body that runs national digital services.", "Runs the My Number Portal."],
 ["My Number Portal|Mynaportal|My Number", "Product", "Japan's official government website for applying for public services online, linked to the 12-digit My Number ID.", "Used by people in Japan for passports, pensions, tax and more."],
 ["Dark Reading", "Organisation", "A cyber security news site for security leaders.", "One of newsploit's 13 sources."],
 ["Omdia", "Company", "A technology research and analysis firm.", "Its surveys are often quoted in security news."],
 ["Forrester", "Company", "A research company that advises businesses on technology.", "Its analysts are often quoted on security trends."],
 ["DDoSecrets", "Organisation", "A group that publishes leaked data it says is in the public interest.", "Often compared to WikiLeaks."],
 ["Google Play", "Product", "Google's official Android app store.", "The safest place for most people to get Android apps."],
 ["Apache Axis", "Technology", "An old open-source toolkit for building web services in Java.", "Version 1.4 is outdated and no longer maintained."],
 ["GLPI", "Product", "Open-source software for IT help desks and tracking company computers.", "Used by many IT departments, especially in Europe."],
 ["NetScaler|Citrix NetScaler", "Product", "Citrix's gateway devices that let staff reach company systems from outside and balance web traffic.", "Sit on the internet edge of many companies, so flaws in them are attacked fast."],
 ["SOCRadar", "Company", "A threat intelligence company that tracks attacks and leaked data.", "Publishes research on attack campaigns."],
 ["Ubiquiti|UniFi", "Company", "A US company that makes UniFi Wi-Fi, routers, cameras and network gear.", "Popular in homes, shops and small offices."],
 ["Jamf", "Company", "A company that makes management and security software for Apple devices in businesses.", "Its Threat Labs research Mac and iPhone malware."],
 ["Apache Software Foundation|ASF", "Organisation", "A non-profit that looks after hundreds of free, open-source software projects.", "Its software, like the Apache web server, runs much of the internet."],
 ["Apache Syncope|Syncope", "Product", "Open-source software for managing user accounts and access.", "Used by organisations to run identity systems."],
 ["Gemini", "Product", "Google's AI assistant and the family of AI models behind it.", "Built into Google apps and Android phones."],
 ["glibc", "Technology", "The GNU C Library, core code used by almost every Linux program.", "A flaw in it affects most Linux systems at once."],
 ["UI-TARS", "Product", "ByteDance's open-source AI agent that operates computers through their screens.", "Popular with developers experimenting with AI agents."],
 ["ByteDance", "Company", "The Chinese tech company that owns TikTok.", "Also publishes open-source AI tools."],
 ["VulnCheck", "Company", "A company that tracks which software flaws attackers are using.", "Keeps its own list of exploited flaws, like CISA's."],
 ["CGI", "Company", "A large IT services company that runs systems for governments and businesses.", "Many US state governments use its software."],
 ["NCCoE", "Organisation", "NIST's National Cybersecurity Center of Excellence.", "Builds free, practical security guides with industry."],
 ["Coalition", "Company", "A US cyber insurance company.", "Its view of risk shapes what security insurers expect."],
 ["Zoho", "Company", "An Indian software company, based in Chennai, that makes business apps like Zoho Mail, Zoho Books and Zoho CRM.", "Used by many small and large businesses in India and worldwide."],
 ["ZeroTier", "Company", "A company whose software links devices into private virtual networks over the internet.", "Used by IT teams, developers and hobbyists."],
 ["Lupovis", "Company", "A threat intelligence company that uses decoy systems to catch attackers.", "Reports early signs of attack campaigns."],
 ["NSA|National Security Agency", "Organisation", "The US National Security Agency.", "Also sets encryption rules for US national security systems."],
 ["GitHub Actions", "Product", "GitHub's built-in system for automatically building, testing and releasing code.", "Used by millions of software projects."],
 ["Princess Cruises", "Company", "A large cruise line owned by Carnival Corporation.", "Has millions of customers worldwide."],
 ["AzCopy", "Product", "A Microsoft command-line tool for copying files to Azure cloud storage.", "A legitimate tool that attackers sometimes misuse."],
 ["Europol", "Organisation", "The European Union's police cooperation agency.", "Leads joint operations against cybercrime groups."],
 ["Check Point", "Company", "A cyber security company known for firewalls and threat research.", "Its research arm publishes regular attack statistics."],
 ["Risky Business", "Organisation", "A security podcast and newsletter network run by Patrick Gray, with news by Catalin Cimpanu.", "One of newsploit's 13 sources."],
 ["Basware", "Company", "A Finnish company that makes invoice and purchasing software for large businesses.", "Used by many large European companies."],
 ["Android", "Product", "Google's phone operating system.", "Runs on most smartphones in the world, including most in India."],
["Zapier", "Company", "A service that connects web apps so tasks between them happen automatically.", "An intruder used a staff account to query customer data."],
["Looker", "Product", "Google's business analytics and reporting tool.", "Zapier's internal analytics tool the intruder queried."],
["Foxit", "Company", "A software company that makes PDF reader and editor apps used by businesses.", "Its Admin Console was breached and customer secrets used."],
["Microsoft Entra ID", "Product", "Microsoft's sign-in and identity service for company accounts, formerly Azure Active Directory.", "Attackers signed in to Foxit apps in 100 customers' Entra tenants."],
["Sift", "Company", "A company whose software helps online services spot fake accounts and fraud.", "The fraud-detection vendor that received the titles."],
["RBI", "Organisation", "The Reserve Bank of India, India's central bank, which also sets cyber security rules for banks.", "Proposed a quantum-safe framework for Indian banks."],
["OpenSSH", "Product", "Free software used to log in to and manage servers securely over a network.", "Released version 10.7 with a large number of fixes."],
["Vail Resorts", "Company", "One of the world's largest ski resort operators, which sells the Epic Pass.", "Data on millions of its guests was stolen and published."],
["Inception", "Group", "A data extortion group running a campaign against many brands.", "The extortion group that published the data."],
["Have I Been Pwned", "Product", "A free website that tells you whether your email was in a known data breach.", "Counted 8.9 million unique email addresses in the data."],
["Report URI", "Company", "A service that collects security reports from websites and browsers.", "Found the exploit kit on 28 December."],
["Virginia", "Organisation", "A US state government.", "Declared a state of emergency over AI-fuelled attacks."],
["ARTEX", "Technology", "An AI-driven penetration testing framework that criminals have used in attacks.", "An AI attack framework linked to the surge."],
["Eshaan Jain", "Person", "A senior product manager at Salesforce working on quote-to-cash systems.", "Wrote the commentary."]
];

/* Wrap the first mention of each known name inside an element with a button that opens a small card. */
(function () {
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/assets\/whoswho\.js.*$/, "");
  var W = window.NP_WHO || [], list = [];
  W.forEach(function (e, i) { e[0].split("|").forEach(function (n) { list.push([n, i]); }); });
  list.sort(function (a, b) { return b[0].length - a[0].length; });
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
  var re = list.length ? new RegExp("(^|[^\\w-])(" + list.map(function (x) { return esc(x[0]); }).join("|") + ")(?![\\w-])") : null;
  var idx = {}; list.forEach(function (x) { idx[x[0]] = x[1]; });
  var SKIP = /^(A|BUTTON|CODE|PRE|SCRIPT|STYLE|INPUT|TEXTAREA|H3|H4|DT|SUMMARY)$/;

  window.npWho = function (root) {
    if (!re || !root) return;
    var seen = {}, walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        for (var p = n.parentNode; p && p !== root; p = p.parentNode) if (SKIP.test(p.nodeName) || (p.classList && (p.classList.contains("who") || p.classList.contains("rd-ppl")))) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    }), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var text = node.nodeValue, frag = null, last = 0, m, r = new RegExp(re.source, "g");
      while ((m = r.exec(text))) {
        var name = m[2], i = idx[name];
        if (seen[i]) continue; seen[i] = 1;
        frag = frag || document.createDocumentFragment();
        var start = m.index + m[1].length;
        frag.appendChild(document.createTextNode(text.slice(last, start)));
        var b = document.createElement("button");
        b.type = "button"; b.className = "who"; b.dataset.who = i; b.textContent = name;
        b.setAttribute("aria-label", name + ": what is this?"); b.setAttribute("aria-expanded", "false");
        frag.appendChild(b); last = start + name.length;
      }
      if (frag) { frag.appendChild(document.createTextNode(text.slice(last))); node.parentNode.replaceChild(frag, node); }
    });
  };

  // The card sits in front of everything. Inside a pop-up (the briefing) it is added to that
  // pop-up, and closing it leaves the reader on the same briefing card.
  var card = null, owner = null, pinned = false, timer = 0;
  function close(back) {
    clearTimeout(timer); if (!card) return;
    var b = owner; card.remove(); card = owner = null; pinned = false;
    b.setAttribute("aria-expanded", "false");
    if (back && b.isConnected) b.focus({ preventScroll: true });
  }
  function place() {
    var r = owner.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight, cw = card.offsetWidth, ch = card.offsetHeight;
    var sheet = owner.closest(".mb-sheet"), min = sheet ? Math.max(8, sheet.getBoundingClientRect().left + 8) : 8;
    var top = r.top - ch - 10; if (top < 8) top = r.bottom + 10;
    card.style.left = Math.min(Math.max(min, r.left + r.width / 2 - cw / 2), vw - cw - 8) + "px";
    card.style.top = Math.max(8, Math.min(top, vh - ch - 8)) + "px";
  }
  function open(b, pin) {
    close(); var e = W[+b.dataset.who]; if (!e) return;
    var name = e[0].split("|")[0], over = b.closest(".mb-ov");
    owner = b; pinned = pin; b.setAttribute("aria-expanded", "true");
    card = document.createElement("div"); card.className = "who-card"; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", name);
    card.innerHTML = '<button type="button" class="who-x" aria-label="Close this explanation">✕</button><span class="k"></span><strong></strong><p class="w"></p>' + (e[3] ? '<p class="u"></p>' : "") + '<a class="go">Breaches and news →</a>';
    var go = card.querySelector(".go"); go.href = BASE + "start.html#who=" + encodeURIComponent(name);
    if (over) { go.target = "_blank"; go.rel = "noopener"; } // a new tab, so the briefing keeps its place
    card.querySelector(".k").textContent = e[1]; card.querySelector("strong").textContent = name;
    card.querySelector(".w").textContent = e[2]; if (e[3]) card.querySelector(".u").textContent = e[3];
    (over || document.body).appendChild(card); place();
    if (pin) card.querySelector(".who-x").focus({ preventScroll: true });
  }
  window.npWhoClose = function () { close(); };
  function at(ev, sel) { return ev.target.closest && ev.target.closest(sel); }
  document.addEventListener("click", function (ev) {
    var b = at(ev, ".who");
    if (b) { ev.preventDefault(); ev.stopPropagation(); if (owner === b && pinned) close(true); else open(b, true); return; }
    if (at(ev, ".who-x")) { ev.stopPropagation(); close(true); return; }
    if (!card || at(ev, ".who-card")) return;
    var held = pinned && card.closest(".mb-ov") && !at(ev, "button,a");
    close(held); if (held) { ev.preventDefault(); ev.stopPropagation(); } // this tap only closes the card, not the briefing
  }, true);
  document.addEventListener("mouseover", function (ev) {
    if (!matchMedia("(hover:hover)").matches) return;
    var b = at(ev, ".who");
    if (b && owner !== b) { if (!pinned) open(b, false); }
    else if (b || at(ev, ".who-card")) clearTimeout(timer);
    else if (card && !pinned) { clearTimeout(timer); timer = setTimeout(close, 300); }
  });
  document.addEventListener("keydown", function (ev) {
    if (!card) return;
    if (ev.key === "Escape") { ev.stopPropagation(); close(true); }
  }, true);
  document.addEventListener("scroll", function (ev) { if (card && !card.contains(ev.target)) close(); }, { passive: true, capture: true });
  window.addEventListener("resize", function () { close(); });
})();
