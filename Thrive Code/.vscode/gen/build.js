// Generates the static HTML pages into ../site (shared header/footer kept in one place).
const fs = require('fs'), path = require('path');
const OUT = path.resolve(__dirname, '../site');
const BRAND = 'Thrive Together';
const SITE = 'https://www.thrivetogether.example';   // placeholder: change to the real domain before publishing
const TODAY = new Date().toISOString().slice(0, 10);
const esc = t => String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
// Single source of truth for sample marketplace items (read from marketplace.js)
const SAMPLE = (() => { const js = fs.readFileSync(path.join(OUT, 'js/marketplace.js'), 'utf8'); const m = js.match(/var SAMPLE = (\[[\s\S]*?\n  \]);/); return m ? eval(m[1]) : []; })();
const ORG = { '@type':'Organization', '@id': SITE + '/#org', name: BRAND, url: SITE + '/', logo: SITE + '/images/logo.svg', description:'Find local support, meet your neighbours and take part in community activities in Coventry.', email:'hello@thrivetogether.example', telephone:'+44 121 496 0123', address:{ '@type':'PostalAddress', streetAddress:'Thrive Together, 24 Elm Gardens', addressLocality:'Coventry', postalCode:'CV1 9ZZ', addressCountry:'GB' }, openingHours:['Mo-Fr 09:00-18:00','Sa 10:00-14:00'] };
const NAV = [['find-support.html','Find support'],['events.html','Events'],['marketplace.html','Marketplace'],['learn.html','Learn'],['get-involved.html','Get involved'],['contact.html','Contact']];
const fwd = '<img class="main-nav__arrow" src="images/icons/forward-16.svg" alt="" width="16" height="16">';

const header = cur => `
  <a class="skip-link" href="#main">Skip to main content</a>
  <div class="urgent-bar" role="note">In a crisis? Call 999, or call Samaritans free on 116 123, any time.</div>
  <div class="account-bar"><div class="container account-bar__inner">
    <p class="account-bar__text" id="account-text">Got things to sell or give away?</p>
    <div class="account-bar__btns" id="account-actions"><a class="btn btn--sm btn--ghost-light" href="seller-login.html">Sign in</a><a class="btn btn--sm btn--yellow" href="seller-register.html">Register to sell</a></div>
  </div></div>
  <header class="site-header">
    <div class="container site-header__inner">
      <a class="brand" href="index.html" aria-label="${BRAND} home">
        <img class="brand__mark" src="images/logo.svg" alt="" width="55" height="43">
        <span class="brand__name">${BRAND}</span>
      </a>
      <nav class="main-nav" id="main-nav" aria-label="Main">
        <p class="main-nav__title">Menu</p>
        <ul class="main-nav__list">
          <li class="main-nav__home"><a class="main-nav__link" href="index.html"${cur==='index.html'?' aria-current="page"':''}>Home${fwd}</a></li>
${NAV.map(([h,l]) => `          <li><a class="main-nav__link" href="${h}"${h===cur?' aria-current="page"':''}>${l}${fwd}</a></li>`).join('\n')}
        </ul>
      </nav>
      <a class="btn btn--help" href="find-support.html">Get help now</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="main-nav">
        <img src="images/icons/hamburger-16.svg" alt="" width="16" height="16"><span>Menu</span>
      </button>
    </div>
  </header>`;

const footer = `
  <footer class="site-footer">
    <div class="container site-footer__inner">
      <div class="site-footer__grid">
        <div>
          <a class="brand" href="index.html" aria-label="${BRAND} home">
            <img class="brand__mark" src="images/logo-light.svg" alt="" width="48" height="37">
            <span class="brand__name">${BRAND}</span>
          </a>
          <p class="site-footer__about">Find local support, meet your neighbours and take part in community activities in Coventry.</p>
        </div>
        <nav aria-label="Footer">
          <h2 class="site-footer__heading">Explore</h2>
          <ul class="site-footer__links">
${NAV.map(([h,l]) => `            <li><a href="${h}">${l}</a></li>`).join('\n')}
          </ul>
        </nav>
        <div>
          <h2 class="site-footer__heading">Contact</h2>
          <div class="site-footer__contact">
            <span>Thrive Together, 24 Elm Gardens, Coventry CV1 9ZZ</span>
            <a href="mailto:hello@thrivetogether.example">hello@thrivetogether.example</a>
            <a href="tel:+441214960123">0121 496 0123</a>
            <span>Mon to Fri 9am to 6pm, Sat 10am to 2pm</span>
          </div>
        </div>
      </div>
      <p class="site-footer__legal">&copy; 2026 ${BRAND}. <a href="seller-login.html">Seller login</a></p>
    </div>
  </footer>`;

const page = ({file, title, desc, body, cur, scripts='', attr='', robots='index,follow', ld=[], ogType='website'}) => {
  const url = SITE + (file === 'index.html' ? '/' : '/' + file), indexable = robots.startsWith('index');
  const seo = indexable ? `
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="${BRAND}">
  <meta property="og:locale" content="en_GB">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}/images/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${BRAND} logo above “You don’t have to do it alone”">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${SITE}/images/og-image.png">` : '';
  const jsonld = ld.length ? '\n' + ld.map(o => `  <script type="application/ld+json">${JSON.stringify(Object.assign({ '@context':'https://schema.org' }, o))}</script>`).join('\n') : '';
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="robots" content="${robots}${indexable ? ',max-image-preview:large' : ''}">
  <meta name="author" content="${BRAND}">
  <meta name="theme-color" content="#0b5d5e">${seo}
  <link rel="icon" href="images/logo.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">${jsonld}
</head>
<body${attr}>${header(cur)}
${body}
${footer}
  <script src="js/main.js"></script>
  <script src="js/account.js"></script>${scripts}
</body>
</html>
`;
};

const intro = (crumb, h1, lead, extra='') => `
    <section class="page-intro" aria-labelledby="page-title">
      <div class="container">
        <p class="breadcrumb"><a href="index.html">Home</a> / ${crumb}</p>
        <h1 class="h1" id="page-title">${h1}</h1>
        <p class="lead">${lead}</p>${extra}
      </div>
    </section>`;

const alt = {
  community:'Four neighbours chatting and laughing over tea at a community café',
  support:'A volunteer showing a leaflet to a visitor at a friendly help desk',
  gathering:'People of different ages chatting over mugs at a community gathering',
  journaling:'A woman writing in a notebook on a park bench in autumn sunshine',
  walk:'Three people walking and talking together in a park',
  craft:'Hands working on paper crafts and wool around a table',
  advice:'An adviser talking through paperwork with a visitor',
  online:'A video call on a tablet in a cosy room',
  'online-tall':'A woman on a video call with two friendly faces on a tablet in a cosy room',
  bedroom:'A calm bedroom with a bedside lamp and a made bed',
  breathe:'A man closing his eyes and taking a slow breath beside a window',
  friends:'Two friends laughing together over cups of tea',
  listening:'Two people talking together in a park',
  'listening-tall':'Two friends talking on a park bench'
};
const img = (n, cls='card__photo') => `<img class="${cls}" src="images/${n}.jpg" alt="${alt[n]}" loading="lazy">`;
// wide photo on desktop, taller crop on tablet/phone (both exported from Figma)
const pic = n => `<picture><source media="(max-width: 1023px)" srcset="images/${n}-tall.jpg"><img class="card__photo" src="images/${n}.jpg" alt="${alt[n]}" loading="lazy"></picture>`;
const icon = (n, cls) => `<img class="${cls}" src="images/icons/${n}.svg" alt="" width="${n.split('-')[1]}" height="${n.split('-')[1]}">`;

/* ------------------------------------------------------------------ HOME */
const helpCard = (ic, t, x) => `
          <a class="card help-card card--link" href="find-support.html">
            <span class="help-card__badge">${icon(ic,'')}</span>
            <div class="help-card__body">
              <h3 class="help-card__title">${t}</h3>
              <p class="help-card__text">${x}</p>
            </div>
            <img class="help-card__arrow" src="images/icons/forward-14.svg" alt="" width="14" height="14">
          </a>`;
const home = `
  <main id="main">
    <section class="hero" aria-labelledby="hero-title">
      <div class="container hero__inner">
        <div class="hero__text">
          <h1 class="h1 h1--hero" id="hero-title">You don't have to do it alone</h1>
          <p class="lead">${BRAND} is a friendly space for people in our community to find support, meet neighbours and feel more connected.</p>
          <div class="hero__actions">
            <a class="btn btn--lg" href="find-support.html">Find support near me</a>
            <a class="btn btn--lg btn--outline" href="events.html">See what's on</a>
          </div>
        </div>
        <img class="hero__photo" src="images/community.jpg" alt="${alt.community}" width="512" height="340">
      </div>
    </section>

    <section class="section" aria-labelledby="help-title">
      <div class="container">
        <h2 class="h2" id="help-title">What do you need help with?</h2>
        <p class="section__intro">Pick the one that feels closest. You can always change your mind.</p>
        <div class="grid-4">${helpCard('smile-29','Feeling low or anxious','Talking therapies, helplines and self-help.')}${helpCard('users-29','Feeling lonely','Friendly groups and social meet-ups nearby.')}${helpCard('house-29','Money or housing worries','Advice services that can help with bills and rent.')}${helpCard('heart-29','Supporting someone else','Guides and groups for friends, family and carers.')}
        </div>
      </div>
    </section>

    <section class="section section--tight" aria-labelledby="how-title">
      <div class="container">
        <h2 class="h2" id="how-title">How ${BRAND} helps</h2>
        <div class="grid-3 feature-grid">
          <article class="card">
            ${img('support')}
            <div class="card__body">
              <h3 class="card__title">Find support near you</h3>
              <p class="card__text">Type in your postcode and see local services, groups and drop-ins.</p>
              <a class="card__link link-strong" href="find-support.html">Search services</a>
            </div>
          </article>
          <article class="card">
            ${img('gathering')}
            <div class="card__body">
              <h3 class="card__title">Join a local event</h3>
              <p class="card__text">Walks, craft mornings and coffee chats. Come along and meet new people.</p>
              <a class="card__link link-strong" href="events.html">See upcoming events</a>
            </div>
          </article>
          <article class="card">
            ${img('journaling')}
            <div class="card__body">
              <h3 class="card__title">Small steps to feel better</h3>
              <p class="card__text">Easy tips on sleep, stress, moving more and staying connected.</p>
              <a class="card__link link-strong" href="learn.html">Read our tips</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="cta" aria-labelledby="cta-title">
      <div class="container cta__inner">
        <div class="cta__text">
          <h2 class="h2" id="cta-title">Want to get involved?</h2>
          <p>Volunteer an hour, share your story or help us run a group. Every bit of time makes our community stronger.</p>
        </div>
        <div class="cta__actions">
          <a class="btn btn--yellow" href="get-involved.html">Become a volunteer</a>
          <a class="btn btn--ghost-light" href="events.html#newsletter">Join our newsletter</a>
        </div>
      </div>
    </section>

    <section class="section" style="padding-bottom:73px" aria-labelledby="coming-title">
      <div class="container">
        <div class="section__head">
          <h2 class="h2" id="coming-title">Coming up</h2>
          <a class="link-strong" href="events.html">View all events</a>
        </div>
        <div class="grid-3 grid-3--tight" style="margin-top:34px">
          <article class="card event-teaser">
            <p class="eyebrow">Every Wednesday, 6pm</p>
            <h3 class="event-teaser__title">Walk and talk</h3>
            <p class="event-teaser__text">A relaxed group walk in the park. All paces welcome.</p>
          </article>
          <article class="card event-teaser">
            <p class="eyebrow">Saturdays, 10am</p>
            <h3 class="event-teaser__title">Coffee and craft morning</h3>
            <p class="event-teaser__text">Bring a project or try something new. Materials provided.</p>
          </article>
          <article class="card event-teaser">
            <p class="eyebrow">First Monday each month</p>
            <h3 class="event-teaser__title">Money worries drop-in</h3>
            <p class="event-teaser__text">Free, friendly advice on bills, benefits and budgeting.</p>
          </article>
        </div>
      </div>
    </section>
  </main>`;

/* --------------------------------------------------------- FIND SUPPORT */
const results = [
  ['listening-service','listening','TALKING AND LISTENING','Community Listening Service','A trained volunteer to talk to, in confidence. Walk in, or phone ahead if you would rather speak first. Open Monday to Thursday evenings.','Thrive Together, 24 Elm Gardens, CV1 9ZZ · 0121 496 0123 · Mon to Thu 5pm to 8pm · Free','free evenings noreferral'],
  ['friday-friends','social','SOCIAL GROUPS','Friday Friends Social Club','Board games, tea and cake and good conversation for anyone who fancies company. Come for ten minutes or stay all afternoon.','Thrive Together, Main Hall · Fridays 1pm to 3.30pm · Free · Step-free access','free stepfree noreferral'],
  ['money-advice','money','MONEY AND HOUSING','Money Advice Drop-in','Confidential help with budgeting, debt, energy bills and benefit claims from trained advisers. Bring any letters you have received.','Thrive Together, Room 2 · First Monday of the month, 2pm to 5pm · Free · No referral needed','free noreferral'],
  ['carers-coffee','carers','CARERS AND FAMILIES','Carers Coffee Morning','A relaxed monthly meet-up for people looking after a partner, parent, child or friend. Meet other carers and hear about local respite and support.','Thrive Together, Garden Room · Second Thursday of the month, 10.30am to 12 noon · Free · Step-free access','free stepfree']
];
const findSupport = `
  <main id="main">${intro('Find support','Find support near you','Enter your postcode and we\'ll show services and groups close to you.',`
        <form class="panel search-box" id="search-form" novalidate aria-label="Search for support">
          <div class="field field--lg">
            <label class="field__label" for="postcode">Your postcode</label>
            <input class="input" id="postcode" name="postcode" type="text" inputmode="text" autocomplete="postal-code" placeholder="e.g. CV1 5FB">
            <span class="field__error" id="postcode-error" role="alert" hidden>Please enter a valid UK postcode, for example CV1 5FB.</span>
          </div>
          <div class="field field--lg">
            <label class="field__label" for="support-type">Type of support</label>
            <select class="select" id="support-type" name="type">
              <option value="all">All support</option>
              <option value="listening">Talking and listening</option>
              <option value="social">Social groups</option>
              <option value="money">Money and housing</option>
              <option value="carers">Carers and families</option>
            </select>
          </div>
          <button class="btn" type="submit">Search</button>
        </form>`)}

    <div class="container results-layout">
      <aside aria-labelledby="filter-title">
        <h2 class="results-layout__heading" id="filter-title">Filter results</h2>
        <div class="filter-list" id="filters">
          <label class="check"><input type="checkbox" name="free" checked> Free to attend</label>
          <label class="check"><input type="checkbox" name="evenings"> Evenings and weekends</label>
          <label class="check"><input type="checkbox" name="stepfree"> Step-free access</label>
          <label class="check"><input type="checkbox" name="noreferral"> No referral needed</label>
        </div>
      </aside>
      <section aria-labelledby="results-title">
        <h2 class="visually-hidden" id="results-title">Results</h2>
        <p class="result-count" id="result-count" aria-live="polite">Showing 4 results</p>
        <ul class="result-list" id="result-list">
${results.map(([id,k,eyebrow,title,text,meta,flags]) => `          <li class="card result-card" data-type="${k}" data-flags="${flags}">
            <div>
              <p class="eyebrow">${eyebrow}</p>
              <h3 class="result-card__title">${title}</h3>
              <p class="result-card__text">${text}</p>
              <p class="result-card__meta">${meta}</p>
            </div>
            <a class="btn btn--outline" href="booking.html?item=${id}" aria-label="View details and book: ${title}">View details</a>
          </li>`).join('\n')}
        </ul>
        <p class="panel no-results" id="no-results" hidden>No matches yet. Try removing a filter or choosing "All support".</p>
      </section>
    </div>
  </main>`;

/* --------------------------------------------------------------- EVENTS */
const ev = (id,cat,photo,when,title,text,meta,wide=false) => `
          <article class="card event-card${wide?' event-card--wide':''}" data-category="${cat}">
            ${img(wide ? photo + '-tall' : photo)}
            <div class="card__body">
              <p class="eyebrow">${when}</p>
              <h3 class="card__title">${title}</h3>
              <p class="card__text">${text}</p>
              <p class="card__meta">${meta}</p>
              <a class="btn" href="booking.html?item=${id}" aria-label="Sign up for ${title}">Sign up</a>
            </div>
          </article>`;
const events = `
  <main id="main">${intro('Events','What\'s on','Friendly, low-pressure events for everyone. Come on your own or bring a friend.')}

    <section class="container" style="padding-bottom:74px" aria-label="Events">
      <div class="chips" role="group" aria-label="Filter events by type">
        <button class="chip" type="button" data-filter="all" aria-pressed="true">All events</button>
        <button class="chip" type="button" data-filter="active" aria-pressed="false">Active</button>
        <button class="chip" type="button" data-filter="creative" aria-pressed="false">Creative</button>
        <button class="chip" type="button" data-filter="advice" aria-pressed="false">Advice</button>
        <button class="chip" type="button" data-filter="online" aria-pressed="false">Online</button>
      </div>
      <div class="event-grid" id="event-grid">${ev('walk-and-talk','active','walk','Every Wednesday · 6pm','Walk and talk','A relaxed group walk in the park. All paces welcome.','Meet at Elm Gardens Park gate · Free')}${ev('coffee-and-craft','creative','craft','Saturdays · 10am','Coffee and craft morning','Bring a project or try something new. Materials provided.','Thrive Together, Main Hall · Free')}${ev('money-drop-in','advice','advice','First Monday each month · 2pm','Money worries drop-in','Free, friendly advice on bills, benefits and budgeting.','Thrive Together, Main Hall · Free')}${ev('evening-chat-circle','online','online','Thursdays · 7pm · Online','Evening chat circle','A small, friendly video chat. Cameras on or off, your choice.','Online · Free',true)}
      </div>

      <form class="panel newsletter" id="newsletter" novalidate aria-labelledby="news-title">
        <div>
          <h2 class="newsletter__title" id="news-title">Never miss an event</h2>
          <p>Get a short monthly email. No spam, and you can unsubscribe whenever you like.</p>
        </div>
        <div class="field">
          <label class="field__label" for="news-email">Email address</label>
          <input class="input" id="news-email" name="email" type="email" autocomplete="email" placeholder="name@example.com">
          <span class="field__error" role="alert" hidden>Please enter a valid email address.</span>
        </div>
        <button class="btn" type="submit">Subscribe</button>
      </form>
      <p class="form-status" role="status" id="news-status" hidden style="margin-top:16px">Thanks! We've noted your email address and will send our next monthly update to it.</p>
    </section>
  </main>`;

/* ---------------------------------------------------------------- LEARN */
const num = (n,t,x) => `
          <li class="five__item">
            <span class="five__num" aria-hidden="true">${n}</span>
            <h3 class="five__title">${t}</h3>
            <p class="five__text">${x}</p>
          </li>`;
const topic = (photo,t,x,link,href,wide=false) => `
          <article class="card topic-card${wide?' topic-card--wide':''}">
            ${img(wide ? photo + '-tall' : photo)}
            <div class="card__body">
              <h3 class="card__title">${t}</h3>
              <p class="card__text">${x}</p>
              <a class="card__link link-strong" href="${href}">${link}</a>
            </div>
          </article>`;
const learn = `
  <main id="main">${intro('Learn','Small steps to feel better','Simple ideas you can try today. You don\'t have to do them all. Pick one that feels doable.')}

    <section class="section" style="padding-bottom:0" aria-labelledby="five-title">
      <div class="container">
        <h2 class="h2" id="five-title">Five everyday habits</h2>
        <p class="section__intro" style="margin-top:23px">A well-known set of everyday habits that can help you feel good and function well.</p>
        <ol class="five">${num(1,'Connect','Message a friend, chat to a neighbour or join a group.')}${num(2,'Be active','A short walk or a stretch counts. Find what you enjoy.')}${num(3,'Keep learning','Try a new recipe, a new skill or a new route home.')}${num(4,'Give','A kind word or some volunteering time can lift your mood too.')}${num(5,'Notice','Pause and pay attention to the world around you and how you feel.')}
        </ol>
      </div>
    </section>

    <section class="section" style="padding-top:53px;padding-bottom:73px" aria-labelledby="topics-title">
      <div class="container">
        <h2 class="h2" id="topics-title">Pick a topic</h2>
        <div class="grid-3 topic-grid">${topic('bedroom','Sleeping better','Try a regular bedtime, a screen-free hour before bed and a cool, dark room.','Read more','#')}${topic('breathe','Coping with stress','Slow breathing, breaking jobs into small steps and taking short breaks can help.','Read more','#')}${topic('friends','Feeling less lonely','Start small: say hello, join a group, or come along to one of our events.','See events','events.html')}${topic('listening','Supporting a friend','Listen without judging, ask how they are and let them know you are there.','Read more','#',true)}
        </div>

        <aside class="panel panel--yellow callout" aria-labelledby="urgent-title">
          <div>
            <h2 class="callout__title" id="urgent-title">Struggling right now?</h2>
            <p>You don't need to wait. Samaritans are free on 116 123, any time. In an emergency, call 999.</p>
          </div>
          <a class="btn" href="contact.html">See all helplines</a>
        </aside>
      </div>
    </section>
  </main>`;

/* --------------------------------------------------------- GET INVOLVED */
const role = (i,t,x,m) => `
          <article class="card role-card">
            <span class="role-card__badge">${icon(i,'')}</span>
            <h3 class="role-card__title">${t}</h3>
            <p class="role-card__text">${x}</p>
            <p class="role-card__meta">${m}</p>
          </article>`;
const step = (n,t,x) => `
          <li class="step">
            <span class="step__num" aria-hidden="true">${n}</span>
            <div><h3 class="step__title">${t}</h3><p class="step__text">${x}</p></div>
          </li>`;
const involved = `
  <main id="main">${intro('Get involved','Get involved','Give an hour, share a skill or help us spread the word. Everyone is welcome, no experience needed.')}

    <section class="section" style="padding-bottom:0" aria-labelledby="ways-title">
      <div class="container">
        <h2 class="h2" id="ways-title">Ways to help</h2>
        <div class="grid-3" style="margin-top:36px">${role('users-33','Group helper','Welcome people at our events, make the tea and help everyone feel at home.','About 2 hours a week · Training given')}${role('chat-33','Friendly caller','Make a weekly phone call to someone who would enjoy a chat.','About 1 hour a week · From home')}${role('pencil-33','Website and social media','Write short posts, take photos or help keep our event listings up to date.','Flexible hours · From home')}
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:67px;padding-bottom:0" aria-labelledby="how-title">
      <div class="container">
        <h2 class="h2" id="how-title">How it works</h2>
        <ol class="grid-3 steps">${step(1,'Tell us about you','Fill in the short form below.')}${step(2,'Have a friendly chat','We\'ll call you to talk about what suits you.')}${step(3,'Get started','We\'ll give you training and a buddy to begin with.')}
        </ol>
      </div>
    </section>

    <section class="section" style="padding-top:42px;padding-bottom:73px" aria-labelledby="signup-title">
      <div class="container">
        <form class="panel form-card form-card--narrow" id="volunteer-form" novalidate>
          <h2 class="form-card__title" id="signup-title">Volunteer sign up</h2>
          <div class="form">
            <div class="form__pair">
              <div class="field">
                <label class="field__label" for="v-name">Your name</label>
                <input class="input" id="v-name" name="name" type="text" autocomplete="name" required>
                <span class="field__error" role="alert" hidden>Please tell us your name.</span>
              </div>
              <div class="field">
                <label class="field__label" for="v-email">Email address</label>
                <input class="input" id="v-email" name="email" type="email" autocomplete="email" required>
                <span class="field__error" role="alert" hidden>Please enter a valid email address.</span>
              </div>
            </div>
            <div class="field">
              <label class="field__label" for="v-role">What would you like to do?</label>
              <select class="select" id="v-role" name="role">
                <option>Group helper</option>
                <option>Friendly caller</option>
                <option>Website and social media</option>
                <option>Not sure yet</option>
              </select>
            </div>
            <div class="field">
              <label class="field__label" for="v-message">Anything else we should know? (optional)</label>
              <textarea class="textarea" id="v-message" name="message" rows="4"></textarea>
            </div>
            <button class="btn" type="submit">Send my details</button>
            <p class="form-note">We only use your details to contact you about volunteering.</p>
            <p class="form-status" role="status" hidden>Thank you! Your details have been received and a member of the team will be in touch within 3 working days.</p>
          </div>
        </form>
      </div>
    </section>
  </main>`;

/* -------------------------------------------------------------- CONTACT */
const faq = (q,a) => `
          <article class="card faq-card">
            <h3 class="faq-card__title">${q}</h3>
            <p>${a}</p>
          </article>`;
const contact = `
  <main id="main">${intro('Contact','Contact us','Questions, ideas or feedback? We\'d love to hear from you.')}

    <div class="container contact-layout">
      <form class="panel form-card" id="contact-form" novalidate aria-labelledby="msg-title" style="padding:37px">
        <h2 class="form-card__title" id="msg-title">Send us a message</h2>
        <div class="form" style="margin-top:24px">
          <div class="field field--lg">
            <label class="field__label" for="c-name">Your name</label>
            <input class="input" id="c-name" name="name" type="text" autocomplete="name" required>
            <span class="field__error" role="alert" hidden>Please tell us your name.</span>
          </div>
          <div class="field field--lg">
            <label class="field__label" for="c-email">Email address</label>
            <input class="input" id="c-email" name="email" type="email" autocomplete="email" required>
            <span class="field__error" role="alert" hidden>Please enter a valid email address.</span>
          </div>
          <div class="field field--lg">
            <label class="field__label" for="c-topic">What is it about?</label>
            <select class="select" id="c-topic" name="topic">
              <option>A question</option>
              <option>Suggest a service or group</option>
              <option>Volunteering</option>
              <option>Website feedback</option>
            </select>
          </div>
          <div class="field field--lg">
            <label class="field__label" for="c-message">Your message</label>
            <textarea class="textarea" id="c-message" name="message" rows="5" style="min-height:142px" required></textarea>
            <span class="field__error" role="alert" hidden>Please write a short message.</span>
          </div>
          <button class="btn" type="submit" style="min-height:49px">Send message</button>
          <p class="form-note">This form is not for emergencies. If you need help right now, use the numbers on the right.</p>
          <p class="form-status" role="status" hidden>Thank you! Your message has been received. We usually reply within 2 working days.</p>
        </div>
      </form>

      <div class="contact-side">
        <section class="panel panel--yellow side-card" aria-labelledby="talk-title">
          <h2 class="side-card__title" id="talk-title">Need to talk now?</h2>
          <div class="helpline"><p class="helpline__name">Samaritans</p><p class="helpline__text">Call free on 116 123, any time</p></div>
          <div class="helpline"><p class="helpline__name">Shout</p><p class="helpline__text">Text SHOUT to 85258, free and confidential</p></div>
          <div class="helpline"><p class="helpline__name">Emergency</p><p class="helpline__text">Call 999 if someone is in immediate danger</p></div>
        </section>

        <section class="panel side-card" aria-labelledby="find-title">
          <h2 class="side-card__title" id="find-title">Find us</h2>
          <div class="find-list">
            <span>Thrive Together, 24 Elm Gardens, Coventry CV1 9ZZ</span>
            <a href="mailto:hello@thrivetogether.example">hello@thrivetogether.example</a>
            <a href="tel:+441214960123">0121 496 0123</a>
            <span>Open Monday to Friday 9am to 6pm, Saturday 10am to 2pm</span>
          </div>
          <div class="map" role="img" aria-label="Illustrative street map showing Thrive Together on Elm Gardens.">
            <img src="images/map.svg" alt="" width="386" height="142">
            <span class="map__label">Thrive Together, Elm Gardens</span>
          </div>
        </section>
      </div>
    </div>

    <section class="container faq" style="padding-bottom:71px" aria-labelledby="faq-title">
      <h2 class="h2" id="faq-title">Common questions</h2>
      <div class="grid-3">${faq('Do I need to pay or be referred?','Most of what we list is free and you can turn up without a referral. Each listing says if it is different.')}${faq('Is what I tell you private?','We only use your details to reply to you. We never sell or share them.')}${faq('Can I suggest a group to add?','Yes please. Choose “Suggest a service or group” in the form above and tell us about it.')}
      </div>
    </section>
  </main>`;

/* -------------------------------------------------------------- BOOKING */
const booking = `
  <main id="main">${intro('<a href="events.html">Events</a> / Book a place','Book a place','Choose an event or service, pick a time and reserve your place. It only takes a minute.')}

    <div class="container booking-layout" id="booking-layout">
      <div class="booking-main">

        <section class="panel my-bookings" id="my-bookings" hidden aria-labelledby="mb-title">
          <h2 class="my-bookings__title" id="mb-title">Your reservations on this device</h2>
          <ul id="my-bookings-list"></ul>
          <p class="form-status" role="status" id="cancel-status" hidden style="margin-top:12px"></p>
        </section>

        <form class="panel booking-form" id="booking-form" novalidate aria-label="Booking form">

          <section class="form-section" aria-labelledby="s1-title">
            <h2 class="form-section__title" id="s1-title"><span class="form-section__num" aria-hidden="true">1</span>What would you like to book?</h2>
            <div class="field field--lg">
              <label class="field__label" for="item">Event or service</label>
              <select class="select" id="item" name="item"></select>
            </div>
          </section>

          <section class="form-section" aria-labelledby="s2-title">
            <h2 class="form-section__title" id="s2-title"><span class="form-section__num" aria-hidden="true">2</span>Choose a date and time</h2>
            <fieldset>
              <legend class="visually-hidden">Available dates and times</legend>
              <div class="slot-group" id="slots"></div>
              <span class="field__error" id="slot-error" role="alert" hidden style="display:block;margin-top:10px">Please choose a date and time.</span>
            </fieldset>
            <p class="slot-note">Times shown are for the next four weeks. Places are limited.</p>
            <div class="field field--lg" style="max-width:320px">
              <label class="field__label" for="places">How many places?</label>
              <select class="select" id="places" name="places">
                <option value="1">1 place</option>
                <option value="2">2 places</option>
                <option value="3">3 places</option>
                <option value="4">4 places</option>
              </select>
              <span class="field__hint">You can book up to 4 places at a time.</span>
            </div>
          </section>

          <section class="form-section" aria-labelledby="s3-title">
            <h2 class="form-section__title" id="s3-title"><span class="form-section__num" aria-hidden="true">3</span>Your details</h2>
            <div class="form-grid-2">
              <div class="field field--lg">
                <label class="field__label" for="b-name">Your name</label>
                <input class="input" id="b-name" name="name" type="text" autocomplete="name" required>
                <span class="field__error" role="alert" hidden>Please tell us your name.</span>
              </div>
              <div class="field field--lg">
                <label class="field__label" for="b-email">Email address</label>
                <input class="input" id="b-email" name="email" type="email" autocomplete="email" required>
                <span class="field__error" role="alert" hidden>Please enter a valid email address.</span>
              </div>
            </div>
            <div class="field field--lg" style="max-width:420px">
              <label class="field__label" for="b-phone">Phone number <span class="field__hint">(optional)</span></label>
              <input class="input" id="b-phone" name="phone" type="tel" autocomplete="tel">
            </div>
          </section>

          <section class="form-section" aria-labelledby="s4-title">
            <h2 class="form-section__title" id="s4-title"><span class="form-section__num" aria-hidden="true">4</span>Support to take part <span class="field__hint" style="font-size:15px;font-weight:400">(optional)</span></h2>
            <fieldset>
              <legend class="visually-hidden">Support you would like</legend>
              <div class="support-list">
                <label class="check"><input type="checkbox" name="support" value="Step-free access"> Step-free access</label>
                <label class="check"><input type="checkbox" name="support" value="Hearing support"> Hearing support</label>
                <label class="check"><input type="checkbox" name="support" value="A quiet space or break area"> A quiet space or break area</label>
                <label class="check"><input type="checkbox" name="support" value="Someone to meet me at the door"> Someone to meet me at the door</label>
              </div>
            </fieldset>
            <div class="field field--lg">
              <label class="field__label" for="b-notes">Anything else we should know?</label>
              <textarea class="textarea" id="b-notes" name="notes" rows="3"></textarea>
            </div>
          </section>

          <section class="form-section" aria-label="Reminders and consent">
            <label class="check check--top"><input type="checkbox" id="b-remind" name="remind" checked> Email me a reminder the day before</label>
            <div>
              <label class="check check--top"><input type="checkbox" id="b-consent" name="consent" required> I agree to ${BRAND} using my details to manage this booking.</label>
              <span class="field__error" id="consent-error" role="alert" hidden>Please tick the box to confirm.</span>
            </div>
            <div class="booking-actions">
              <button class="btn" type="submit">Reserve my place</button>
              <a class="btn btn--outline" href="events.html">Cancel</a>
            </div>
            <p class="form-note">Free to attend. You can cancel from this page at any time.</p>
          </section>
        </form>

        <section class="panel confirmation" id="confirmation" hidden aria-labelledby="conf-title">
          <div class="confirmation__tick"><img src="images/icons/check-18.svg" alt="" width="28" height="28"></div>
          <h2 class="confirmation__title" id="conf-title" tabindex="-1">You're booked in</h2>
          <p class="lead">We've saved your place. Your booking details are below, for <strong id="conf-email"></strong>. Take a screenshot or add it to your calendar so you have it to hand.</p>
          <p>Booking reference <span class="confirmation__ref" id="conf-ref"></span></p>
          <dl class="summary__rows" id="conf-rows"></dl>
          <div class="booking-actions">
            <button class="btn" type="button" id="add-calendar">Add to calendar</button>
            <button class="btn btn--outline" type="button" id="book-another">Book something else</button>
            <a class="btn-text" href="events.html">Back to events</a>
          </div>
        </section>
      </div>

      <aside class="panel summary" id="summary" aria-labelledby="summary-title" aria-live="polite">
        <img class="summary__photo" id="summary-photo" src="images/walk.jpg" alt="">
        <div class="summary__body">
          <p class="eyebrow summary__type" id="summary-type"></p>
          <h2 class="summary__title" id="summary-title"></h2>
          <dl class="summary__rows">
            <div class="summary__row"><dt>When</dt><dd id="sum-when"></dd></div>
            <div class="summary__row"><dt>Where</dt><dd id="sum-where"></dd></div>
            <div class="summary__row"><dt>Places</dt><dd id="sum-places"></dd></div>
            <div class="summary__row"><dt>Cost</dt><dd>Free</dd></div>
          </dl>
          <div class="summary__expect">
            <h3>What to expect</h3>
            <ul id="sum-expect"></ul>
          </div>
        </div>
      </aside>
    </div>
  </main>`;




/* ---------------------------------------------------------- MARKETPLACE */
const cats = ['All items','Furniture','Home and kitchen','Clothing','Books','Garden','Bikes and toys','Marketplace'];
const priceLabel = p => p === 0 ? 'Free' : '£' + p;
const agoText = d => d === 0 ? 'Today' : d === 1 ? 'Yesterday' : d + ' days ago';
const sampleImage = it => it.photoFile || 'images/market/donation-box.jpg';
const staticCards = SAMPLE.map(it => `
          <li class="market-card"><a class="market-card__open" href="marketplace.html?item=${it.id}"><img class="market-card__img" src="${esc(sampleImage(it))}" alt="" width="400" height="400" loading="lazy"><span class="market-card__body"><span class="market-card__price${it.p===0?' is-free':''}">${priceLabel(it.p)}</span><span class="market-card__title">${esc(it.t)}</span><span class="market-card__meta">${esc(it.a)} · ${agoText(it.d)}</span><span class="market-card__meta">Example photo</span></span></a></li>`).join('');
const marketplace = `
  <main id="main">${intro('Marketplace','Marketplace','Give, swap or sell things you no longer need, and find low-cost items from people nearby. Free items come first.',`
        <div class="btns market-intro__actions">
          <button class="btn" type="button" id="open-sell">Give or sell an item</button>
          <a class="btn btn--outline" href="#market-grid">Browse items</a>
          <a class="btn btn--outline" href="seller-login.html">Seller login</a>
          <button class="btn btn--outline" type="button" id="open-inbox">Messages <span class="market-badge" id="inbox-badge" aria-label="unread messages"></span></button>
        </div>`)}

    <div class="container market-layout">
      <aside class="market-filters" aria-labelledby="mf-title">
        <h2 class="market-filters__title" id="mf-title">Find an item</h2>
        <div class="field">
          <label class="field__label" for="m-search">Search</label>
          <input class="input" id="m-search" type="search" placeholder="e.g. bike, kettle, coat" autocomplete="off">
        </div>
        <div class="field">
          <span class="field__label" id="m-cat-label">Category</span>
          <div class="market-cats" id="m-cats" role="group" aria-labelledby="m-cat-label">
${cats.map((c,i)=>`            <button class="market-cat" type="button" data-cat="${i===0?'all':c}" aria-pressed="${i===0}">${c}</button>`).join('\n')}
          </div>
        </div>
        <div class="field">
          <label class="field__label" for="m-price">Price</label>
          <select class="select" id="m-price">
            <option value="any">Any price</option>
            <option value="free">Free</option>
            <option value="10">Up to £10</option>
            <option value="25">Up to £25</option>
            <option value="100">Up to £100</option>
          </select>
        </div>
        <label class="check"><input type="checkbox" id="m-saved"> Show my saved items only</label>
        <button class="btn btn--outline" type="button" id="m-reset">Clear filters</button>
      </aside>

      <section class="market-main" aria-labelledby="market-title">
        <div class="market-toolbar">
          <div>
            <h2 class="market-main__title" id="market-title">Today's picks</h2>
            <p class="market-count" id="m-count" aria-live="polite"></p>
          </div>
          <div class="field market-sort">
            <label class="field__label" for="m-sort">Sort by</label>
            <select class="select" id="m-sort">
              <option value="new">Newest first</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </div>
        </div>
        <p class="sm">Items marked “Example photo” use illustrative images.</p>
        <ul class="market-grid" id="market-grid">${staticCards}</ul>
        <p class="panel no-results" id="m-empty" hidden>Nothing matches yet. Try another category, or clear the filters.</p>
        <details class="sm" id="market-photo-credits">
          <summary>Photo credits</summary>
          <p>Example photos from <a href="https://www.pexels.com/license/">Pexels</a>. The <a href="https://commons.wikimedia.org/wiki/File:Razor_new_a_3619196774_823ec7c717_z.jpg">scooter photo</a> by abbamouse was cropped and resized and is licensed under <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>.</p>
          <p>The <a href="https://commons.wikimedia.org/wiki/File:Balance_bike.jpg">balance bike photo</a> by Keiichirou Shikano was resized and is licensed under <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>.</p>
        </details>
        <aside class="panel panel--yellow market-safety" aria-labelledby="safe-title">
          <h2 class="market-safety__title" id="safe-title">Stay safe when you swap</h2>
          <ul>
            <li>Meet in a public, well-lit place, and bring a friend if you can.</li>
            <li>Never share bank details or send money before you see an item.</li>
            <li>Payment is arranged directly between neighbours. Thrive Together never handles money or takes a fee.</li>
          </ul>
        </aside>
      </section>
    </div>

    <dialog class="market-dialog" id="item-dialog" aria-labelledby="d-title">
      <div class="market-dialog__inner" id="item-body"></div>
    </dialog>

    <dialog class="market-dialog" id="inbox-dialog" aria-labelledby="inbox-title">
      <div class="market-dialog__inner">
        <div class="market-dialog__head"><h2 class="market-dialog__h" id="inbox-title">Messages from buyers</h2><button class="btn-text" type="button" data-close>Close</button></div>
        <p class="sm" style="margin:0">Recent enquiries about your items. Replies from neighbours appear here.</p>
        <ul class="market-inbox" id="inbox-list"></ul>
      </div>
    </dialog>

    <dialog class="market-dialog" id="sell-dialog" aria-labelledby="sell-title">
      <form class="market-dialog__inner" id="sell-form" method="dialog" novalidate>
        <div class="market-dialog__head"><h2 class="market-dialog__h" id="sell-title">Give or sell an item</h2><button class="btn-text" type="button" data-close>Close</button></div>
        <div class="field"><label class="field__label" for="s-title">What are you offering?</label><input class="input" id="s-title" type="text" maxlength="60" required><span class="field__error" role="alert" hidden>Please say what the item is.</span></div>
        <div class="form-grid-2">
          <div class="field"><label class="field__label" for="s-price">Price in pounds <span class="field__hint">(0 for free)</span></label><input class="input" id="s-price" type="number" min="0" max="999" step="1" value="0" required><span class="field__error" role="alert" hidden>Enter a price from 0 to 999.</span></div>
          <div class="field"><label class="field__label" for="s-cat">Category</label><select class="select" id="s-cat">
${cats.slice(1).map(c=>`            <option>${c}</option>`).join('\n')}
          </select></div>
        </div>
        <div class="field"><label class="field__label" for="s-area">Pick-up area</label><input class="input" id="s-area" type="text" maxlength="40" placeholder="e.g. Near CV1" required><span class="field__error" role="alert" hidden>Please add a pick-up area.</span></div>
        <div class="field"><label class="field__label" for="s-desc">Description</label><textarea class="textarea" id="s-desc" rows="3" maxlength="300"></textarea></div>
        <div class="btns"><button class="btn" type="submit">Post my item</button><button class="btn btn--outline" type="button" data-close>Cancel</button></div>
        <p class="form-note">Your listing is saved on this device and appears in the marketplace straight away.</p>
      </form>
    </dialog>
  </main>`;

const { sellerRegister, sellerLogin, sellerDash, sellerShop } = require('./seller-pages')({ cats });

const crumbs = (name, file) => ({ '@type':'BreadcrumbList', itemListElement:[ { '@type':'ListItem', position:1, name:'Home', item: SITE + '/' }, { '@type':'ListItem', position:2, name, item: SITE + '/' + file } ] });
const faqLd = html => { const out = []; const re = /faq-card__title">([^<]+)<\/h3>\s*<p>([^<]+)<\/p>/g; let m; while ((m = re.exec(html))) { out.push({ '@type':'Question', name: m[1].replace(/&#?\w+;/g, '’'), acceptedAnswer:{ '@type':'Answer', text: m[2].replace(/&#?\w+;/g, '’') } }); } return { '@type':'FAQPage', mainEntity: out }; };
const listLd = (html, cls) => { const re = new RegExp('<h3 class="' + cls + '[^"]*">([^<]+)</h3>', 'g'); const names = []; let m; while ((m = re.exec(html))) { names.push(m[1]); } return { '@type':'ItemList', itemListElement: names.map((n, i) => ({ '@type':'ListItem', position:i+1, name:n })) }; };
const productsLd = { '@type':'ItemList', name:'Community marketplace listings', itemListElement: SAMPLE.map((it, i) => ({ '@type':'ListItem', position:i+1, item:{ '@type':'Product', name: it.t, description: it.desc, image: SITE + '/' + sampleImage(it), category: it.c, itemCondition: /new/i.test(it.cond) ? 'https://schema.org/NewCondition' : 'https://schema.org/UsedCondition', offers:{ '@type':'Offer', price: String(it.p), priceCurrency:'GBP', availability:'https://schema.org/InStock', areaServed: it.a, url: SITE + '/marketplace.html?item=' + it.id } } })) };
const NOINDEX = 'noindex,nofollow';
const pages = [
  {file:'index.html', cur:'index.html', title:BRAND, desc:'Find local support, join friendly events and meet neighbours in Coventry. Free to use, welcoming and no referral needed for most services.', body:home,
    ld:[ ORG, { '@type':'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: BRAND, publisher:{ '@id': SITE + '/#org' }, inLanguage:'en-GB' } ]},
  {file:'find-support.html', cur:'find-support.html', title:`Find Local Support | ${BRAND}`, desc:'Search local services, groups and drop-in sessions by postcode. Support for low mood, loneliness, money worries, housing and caring for someone else.', body:findSupport, ld:[crumbs('Find support','find-support.html')]},
  {file:'events.html', cur:'events.html', title:`Community Events and Groups in Coventry | ${BRAND}`, desc:'Friendly, low-pressure events: walk and talk, coffee and craft, money drop-ins and online chat circles. Come on your own or bring a friend.', body:events, ld:[crumbs('Events','events.html'), listLd(events,'')]},
  {file:'booking.html', cur:'events.html', title:`Book a Place at an Event | ${BRAND}`, desc:'Reserve a free place at a community event or service in a minute. Choose a date, tell us what support you need, and cancel any time.', body:booking, scripts:'\n  <script src="js/booking.js"></script>', ld:[crumbs('Book a place','booking.html')]},
  {file:'marketplace.html', cur:'marketplace.html', title:`Marketplace | ${BRAND}`, desc:'Browse free and low-cost furniture, clothes, books, bikes and more from neighbours in Coventry. Give, swap or sell safely, with seller shops and messaging.', body:marketplace, scripts:'\n  <script src="js/listing-photos.js"></script>\n  <script src="js/marketplace.js"></script>', ld:[crumbs('Marketplace','marketplace.html'), productsLd]},
  {file:'seller-register.html', cur:'marketplace.html', title:`Register as a Seller | ${BRAND}`, desc:'Create a free seller account to list items, customise your shop and reply to buyers.', body:sellerRegister, attr:' data-page="register"', robots:NOINDEX, scripts:'\n  <script src="js/seller.js"></script>'},
  {file:'seller-login.html', cur:'marketplace.html', title:`Seller Sign In | ${BRAND}`, desc:'Sign in to manage your marketplace listings, prices and messages.', body:sellerLogin, attr:' data-page="login"', robots:NOINDEX, scripts:'\n  <script src="js/seller.js"></script>'},
  {file:'seller-dashboard.html', cur:'marketplace.html', title:`Seller Centre | ${BRAND}`, desc:'Manage your Thrive Together listings, prices, shop and buyer messages.', body:sellerDash, attr:' data-page="dashboard"', robots:NOINDEX, scripts:'\n  <script src="js/listing-photos.js"></script>\n  <script src="js/seller.js"></script>'},
  {file:'seller-shop.html', cur:'marketplace.html', title:`Seller Shop | ${BRAND}`, desc:'A local seller on the Thrive Together marketplace.', body:sellerShop, robots:NOINDEX, scripts:'\n  <script src="js/listing-photos.js"></script>\n  <script src="js/shop.js"></script>'},
  {file:'learn.html', cur:'learn.html', title:`Practical Tips and Guides | ${BRAND}`, desc:'Explore practical tips for sleeping better, coping with stress, feeling less lonely and supporting a friend.', body:learn, ld:[crumbs('Learn','learn.html')]},
  {file:'get-involved.html', cur:'get-involved.html', title:`Volunteer in Coventry | ${BRAND}`, desc:'Give a few hours to your community. See volunteer roles, what training you get and how to sign up.', body:involved, ld:[crumbs('Get involved','get-involved.html')]},
  {file:'contact.html', cur:'contact.html', title:`Contact and Helplines | ${BRAND}`, desc:'Get in touch with Thrive Together, find helplines open now and read answers to common questions about our services.', body:contact, ld:[crumbs('Contact','contact.html'), faqLd(contact)]},
  {file:'404.html', cur:'', title:`Page Not Found | ${BRAND}`, desc:"Thrive Together couldn't find this page. Find links to the homepage, support services and marketplace.", robots:NOINDEX, body:`
  <main id="main"><section class="page-intro"><div class="container"><h1 class="h1">We can't find that page</h1><p class="lead">The link may be old or mistyped. Try one of these instead.</p><div class="btns"><a class="btn" href="index.html">Go to the home page</a><a class="btn btn--outline" href="find-support.html">Find support</a><a class="btn btn--outline" href="marketplace.html">Visit the marketplace</a></div></div></section></main>`}
];
for (const p of pages) fs.writeFileSync(path.join(OUT, p.file), page(p));
console.log('wrote', pages.map(p => p.file).join(', '));

// robots.txt and sitemap.xml
const indexable = pages.filter(p => !(p.robots || '').startsWith('noindex'));
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map(p => `  <url><loc>${SITE}${p.file === 'index.html' ? '/' : '/' + p.file}</loc><lastmod>${TODAY}</lastmod><changefreq>${p.file === 'marketplace.html' ? 'daily' : 'monthly'}</changefreq><priority>${p.file === 'index.html' ? '1.0' : p.file === 'marketplace.html' || p.file === 'find-support.html' ? '0.8' : '0.6'}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('seo files written; indexable pages:', indexable.length);
