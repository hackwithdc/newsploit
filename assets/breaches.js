/* newsploit "Who's who" breach history.
   Only real, documented incidents, each with a link to the company's own statement or a trusted news report.
   Key = the first name in NP_WHO. Each entry: [when, headline, what happened in simple words, source link, source name]
   News from newsploit editions is added automatically on the Start here page. */
window.NP_BREACH = {
 "Microsoft 365": [
  ["Jan 2024", "Russian hackers read Microsoft leaders' email", "A Russian government hacking group, Midnight Blizzard, guessed the password of an old test account, then used it to read emails of some senior Microsoft leaders and staff.", "https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/", "Microsoft"],
  ["Jul 2023", "Chinese hackers forged logins to read government email", "A China-based group Microsoft calls Storm-0558 got hold of a Microsoft signing key and used it to forge logins. It read email at about 25 organisations, including U.S. government agencies.", "https://msrc.microsoft.com/blog/2023/07/microsoft-mitigates-china-based-threat-actor-storm-0558-targeting-of-customer-email/", "Microsoft"]
 ],
 "Ivanti": [
  ["Jan 2024", "Hackers used two unpatched flaws in Ivanti's VPN worldwide", "Ivanti Connect Secure lets staff connect to work from home. Two flaws in it were used to break into organisations around the world before a fix existed. CISA ordered U.S. agencies to act within days.", "https://www.cisa.gov/news-events/directives/ed-24-01-mitigate-ivanti-connect-secure-and-ivanti-policy-secure-vulnerabilities", "CISA"]
 ],
 "Okta": [
  ["Oct 2023", "Hackers got into Okta's customer support system", "Attackers used a stolen staff login to reach Okta's support system. Files customers had uploaded for support contained login tokens, which were then used against customers such as 1Password and Cloudflare. Okta later said contact details of all its support users were taken.", "https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/", "Okta"]
 ],
 "Cloudflare": [
  ["Nov 2023", "Attackers used logins left over from the Okta breach", "Cloudflare had not changed a few tokens and passwords exposed in the Okta breach. A government-backed attacker used them to get into its internal wiki and code system. Cloudflare says customer data and systems were not affected.", "https://blog.cloudflare.com/thanksgiving-2023-security-incident", "Cloudflare"]
 ],
 "1Password": [
  ["Oct 2023", "Suspicious activity in its Okta account", "After the Okta support breach, someone used a stolen session to try to act inside 1Password's Okta account. 1Password stopped it and says no user data or vaults were touched.", "https://1password.com/blog/okta-incident", "1Password"]
 ],
 "MongoDB": [
  ["Dec 2023", "A phishing attack exposed customer contact details", "Attackers phished MongoDB staff and got into some company systems, exposing customer names, phone numbers, email addresses and account details. MongoDB said the databases customers store in its Atlas cloud were not accessed.", "https://mongodb.com/blog/post/mongodb-security-incident-update-december-20-2023", "MongoDB"]
 ],
 "GitHub": [
  ["Apr 2022", "Stolen app keys used to download private code", "Attackers stole the keys GitHub had given two partner apps, Heroku and Travis CI. They used them to download private code from dozens of organisations, including npm.", "https://github.blog/2022-04-15-security-alert-stolen-oauth-user-tokens/", "GitHub"]
 ],
 "Barracuda": [
  ["May 2023", "Email security boxes hacked so deeply they had to be thrown away", "A China-linked group used a flaw (CVE-2023-2868) in Barracuda's Email Security Gateway for months. Barracuda told customers to replace the devices completely, because patching was not enough.", "https://www.techtarget.com/cybersecurity/news/366539605/Barracuda-Replace-vulnerable-ESG-devices-immediately", "TechTarget"]
 ],
 "OpenAI": [
  ["Mar 2023", "A bug showed some ChatGPT users other people's data", "A bug in an open-source library made some users see other people's chat titles, and briefly exposed partial payment details of about 1.2% of ChatGPT Plus subscribers.", "https://openai.com/index/march-20-chatgpt-outage/", "OpenAI"]
 ],
 "Meta": [
  ["Sep 2018", "Facebook's 'View As' bug let attackers take over accounts", "Bugs linked to the 'View As' feature let attackers steal the tokens that keep people logged in. About 50 million accounts were affected, and Facebook logged out about 90 million people to be safe.", "https://about.fb.com/news/2018/09/security-update/", "Meta"]
 ],
 "Google": [
  ["Jun 2025", "Hackers took data from one of Google's Salesforce databases", "The ShinyHunters gang phoned staff pretending to be IT support, then took mostly basic contact details of small and medium businesses from one Google Salesforce database.", "https://www.bleepingcomputer.com/news/security/google-suffers-data-breach-in-ongoing-salesforce-data-theft-attacks/", "BleepingComputer"]
 ],
 "Apple": [
  ["Jun 2023", "Operation Triangulation: iPhones hacked with no click", "Kaspersky found that iPhones of its own staff had been hacked through an invisible iMessage attachment that needed no tap. The attack chained several Apple flaws, which Apple then fixed.", "https://securelist.com/operation-triangulation/109842/", "Kaspersky"]
 ],
 "Oracle": [
  ["Mar 2025", "Hacker stole login data from old Oracle Cloud servers", "A hacker claimed to have 6 million records from Oracle Cloud's login servers. Oracle first denied it, then privately told customers that old servers had been breached.", "https://www.bleepingcomputer.com/news/security/oracle-privately-confirms-cloud-breach-to-customers/", "BleepingComputer"]
 ],
 "CISA": [
  ["Feb 2024", "The U.S. cyber agency was itself hacked through Ivanti flaws", "Attackers used the Ivanti VPN flaws to get into two CISA systems, including one holding chemical plant security plans. CISA took them offline and warned the companies involved.", "https://www.cisa.gov/csat-notification", "CISA"]
 ],
 "USPS": [
  ["Nov 2018", "A website flaw exposed data on 60 million users", "A weakness in a USPS website feature let any logged-in user look up other customers' account details, such as email addresses and phone numbers. USPS fixed it after KrebsOnSecurity reported it.", "https://krebsonsecurity.com/2018/11/usps-site-exposed-data-on-60-million-users/", "KrebsOnSecurity"]
 ],
 "FBI": [
  ["Nov 2021", "FBI email server used to send fake warnings", "A badly set up FBI web portal let a hacker send thousands of fake warning emails from a real FBI address. The FBI said no data or personal information was accessed.", "https://www.fbi.gov/news/press-releases/fbi-statement-on-incident-involving-fake-emails", "FBI"]
 ]
};
