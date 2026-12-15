export const nav = [
  { href: '#problem', label: 'Problem' },
  { href: '#solution', label: 'Solution' },
  { href: '#technology', label: 'Technology' },
  { href: '#roadmap', label: 'Roadmap' },
  { href: '#team', label: 'Team' },
]

export const hero = {
  eyebrow: 'Optical ground station as a service',
  title: "Future data will travel on light. We're building the infrastructure to make it happen.",
  sub: 'A mesh network of low-cost optical ground stations, so every satellite in low Earth orbit always finds a clear sky to download.',
  primary: 'Partner with us',
  secondary: 'See how it works',
  sceneText:
    'Animation: a satellite orbits the Earth and sends data by laser to a ground station. When clouds cover that station, the laser moves to another one under clear sky.',
}

export const problem = {
  eyebrow: 'The problem',
  title: 'The data bottleneck is choking the space economy.',
  body: [
    'An operator spends millions on a satellite with a superb camera. Every image weighs gigabytes, and it captures hundreds per orbit.',
    'Then radio gets in the way. Bandwidth is limited and passes are short, so only a fraction reaches the ground. The rest is thrown away, waits hours in a queue, or the mission flies a worse camera.',
  ],
  visual: { captured: 'Captured in orbit', radio: 'Radio downlink', received: 'Received' },
  points: [
    { title: 'Low data rates', body: 'Physical limits keep radio downlinks from scaling with the data satellites now produce.' },
    { title: 'Congested spectrum', body: 'Operators spend years on licenses and band auctions before they can transmit.' },
    { title: 'Vulnerable links', body: 'Radio beams spread wide, which exposes them to jamming, interference and spoofing.' },
  ],
}

export const optical = {
  eyebrow: 'Why optical',
  title: "Lasers break through radio's limits.",
  points: [
    { title: 'Unmatched bandwidth', body: 'Orders of magnitude faster than radio, so a short pass is enough to empty the onboard storage.' },
    { title: 'Data security', body: 'The beam is so narrow that it is very hard to intercept or jam.' },
    { title: 'Regulatory freedom', body: 'Operators need no radio spectrum license to send their data down.' },
    { title: 'SWaP efficiency', body: 'Terminals are smaller and lighter and draw less power, which suits CubeSats.' },
  ],
  catchTitle: 'But a single cloud can block a multi‑million‑euro optical station.',
}

export const solution = {
  eyebrow: 'The KyberComm solution',
  title: 'Smaller stations. Larger networks.',
  body: 'Instead of a few giant stations in remote places, we deploy many compact, low-cost nodes designed for low Earth orbit. When a cloud blocks one, the downlink goes to another with clear sky.',
  single: '1 big station',
  mesh: 'KyberComm mesh',
  meter: 'Link availability',
  note: 'Illustrative simulation. Node positions and weather are not real data.',
  pillars: [
    { title: 'Location freedom', body: 'Nodes fit on rooftops and campuses next to fast fibre. They do not need a remote mountaintop.' },
    { title: 'Proven technology', body: 'We adapt off-the-shelf components from other industries and stay compatible with telecom standards. That lowers the cost of each station.' },
    { title: 'Automatic routing', body: 'Every pass goes to the best station available, which keeps the service reliable in bad weather.' },
  ],
}

export const steps = {
  eyebrow: 'How it works',
  title: 'From orbit to your servers in one pass.',
  items: [
    { title: 'The satellite comes into view', body: 'Any low Earth orbit satellite with a compatible optical terminal can connect.' },
    { title: 'The network picks the clearest node', body: 'Scheduling follows the weather and selects a station with open sky.' },
    { title: 'Your data lands', body: 'It comes down at optical speed and goes straight to you. Pay per pass or by data volume.' },
  ],
}

export const technology = {
  eyebrow: 'Technology',
  title: 'Not just theory.',
  body: 'Our prototype already tracks satellites autonomously and focuses their light onto a simulated receiver. A fine steering mirror keeps the pointing precise, and tracking and data reception run on separate optical paths.',
  specs: [
    ['Wavelength', '1550 nm'],
    ['Aperture', '~30 cm'],
    ['Target orbit', 'LEO'],
    ['Tracking', 'Autonomous'],
    ['Fine pointing', 'Steering mirror'],
    ['Standards', 'CCSDS / telecom'],
  ],
  nextLabel: 'Up next',
  next: 'A ground-to-ground optical link with a prototype transmitter and receiver.',
  illustration: 'Illustration: tracking view',
}

export const market = {
  eyebrow: 'Market',
  title: 'Capturing the optical transition.',
  stats: [
    { prefix: '€', value: 11.5, decimals: 1, suffix: 'B', label: 'Ground segment revenue in 2032' },
    { prefix: '€', value: 674, decimals: 0, suffix: 'M', label: 'Ground Station as a Service revenue in 2032' },
    { prefix: '', value: 31.3, decimals: 1, suffix: '%', label: 'Yearly growth of optical GSaaS, 2026 to 2035' },
  ],
  source: 'Sources: internal analysis based on Novaspace, EUSPA and SIA reports.',
  customers: [
    { title: 'Earth observation first', body: 'These constellations produce the most data, and every extra gigabyte they download is revenue.' },
    { title: 'Defence and institutions', body: 'Missions that need data sovereignty get a direct downlink, without passing through a third-party relay constellation.' },
  ],
}

export const beyond = {
  eyebrow: 'Beyond LEO',
  title: 'Same network. Different sky.',
  body: 'Many small stations can point at one target and combine their signals, a technique called an optical array receiver. That opens up the Moon and deep space. Any node can then drop out to serve a low Earth orbit customer and rejoin later.',
  earth: 'Station array',
  moon: 'Moon',
}

export const roadmap = {
  eyebrow: 'Roadmap',
  title: 'Four steps to a 40‑node network.',
  items: [
    { title: 'Validate', when: '0–12 months', body: ['Validate the prototype link', 'Lock partner specs', 'Sign first letters of intent'] },
    { title: 'Launch', when: '12–24 months', body: ['Deploy the first station', 'Close a paid pilot', 'Iterate on feedback'] },
    { title: 'Commercialize', when: '24–36 months', body: ['Paid downlinks live', 'Multi-year contracts', 'Grow the customer pipeline'] },
    { title: 'Expand', when: '36–72 months', body: ['Open new regions', 'Reach 40 nodes', 'Lunar and deep space'] },
  ],
}

export const team = {
  eyebrow: 'Team',
  title: 'Three engineers. One network.',
  body: 'We have been friends since high school. Since then our software has run on the International Space Station, we won the Italian ESA CanSat challenge, and we flew a space telescope on a balloon to photograph the Milky Way from 30 km up.',
  people: [
    { name: 'Fabio Vito Spadaro', initials: 'FS', photo: null as string | null, role: 'Co-Founder & CEO', creds: ['Led operations at a seed-stage aerospace startup', 'PoliSpace Stargazer project manager'] },
    { name: 'Leonardo Rossoni', initials: 'LR', photo: null as string | null, role: 'Co-Founder & CTO', creds: ['Led avionics and RF comms at a seed-stage aerospace startup', 'Optical payloads at D-Orbit'] },
    { name: 'Leonardo Matteo Bolognese', initials: 'LB', photo: null as string | null, role: 'Co-Founder & CIO', creds: ['Signal processing and communications, EPFL', 'Telemetry and ML data pipelines at two companies'] },
  ],
  stripLabel: 'Where we studied, competed and built',
  strip: ['Politecnico di Milano', 'EPFL', 'ESA CanSat', 'TEF Ignition'],
}

export const closing = {
  title: 'Ready when your satellite is.',
  audiences: [
    { role: 'Satellite operator', title: 'Satellite operators', cta: 'Book a downlink pilot' },
    { role: 'Investor', title: 'Investors', cta: 'Request the deck' },
    { role: 'Site partner', title: 'Site partners', cta: 'Host a station' },
  ],
  form: { name: 'Name', organisation: 'Organisation', role: 'I am a', message: 'Message', submit: 'Write the email', hint: 'Opens a draft in your email app.' },
}

export const footer = { tagline: 'Optical ground stations as a service', legal: '© 2026 KyberComm' }
