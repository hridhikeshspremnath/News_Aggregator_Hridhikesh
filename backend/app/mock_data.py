"""Offline fallback articles so the app works without an API key / on rate limits."""
import hashlib

_RAW = {
    "tech": [
        ("Chipmaker unveils next-generation AI accelerator", "TechWire",
         "A leading chipmaker unveiled a new AI accelerator on Tuesday that it says doubles training speed. The chip uses a new packaging method to cut power use by thirty percent. Cloud providers have already placed large orders for the first production batch. Analysts say the launch raises pressure on rivals to respond within the year. Shipments are expected to begin early next quarter."),
        ("Open-source browser engine gains major performance boost", "DevDaily",
         "Developers of a popular open-source browser engine released an update that speeds up page loads by roughly twenty percent. The release rewrites the layout system to use multiple threads. Early benchmarks show big gains on image-heavy sites. Maintainers thanked hundreds of volunteers for testing the changes. A stable version is planned within six weeks."),
        ("Startup launches voice assistant that runs fully on-device", "ByteNews",
         "A young startup launched a voice assistant that processes all speech locally on a phone. The company says no audio ever leaves the device, improving privacy. The model was compressed to fit within two gigabytes of memory. Reviewers praised the response speed but noted limited language support. The firm plans to add ten more languages by summer."),
        ("Cybersecurity firms warn of rise in password-less phishing", "SecureNow",
         "Security researchers reported a sharp rise in phishing attacks that bypass passwords entirely. Attackers trick users into approving fake login prompts on their devices. Experts recommend using hardware security keys for important accounts. Several banks have started alerting customers about the trend. Regulators are expected to publish new guidance next month."),
        ("Electric scooter makers adopt standard battery swap design", "GadgetPost",
         "Several electric scooter makers agreed on a common battery swap standard this week. The shared design lets riders exchange depleted packs at any partner station. Backers say it will cut charging downtime to under a minute. Cities are being invited to host the first swap stations. Pilot programs will begin in three metropolitan areas."),
    ],
    "finance": [
        ("Central bank holds rates steady, signals cautious outlook", "MarketPulse",
         "The central bank kept its benchmark interest rate unchanged on Wednesday. Officials said inflation is easing but remains above target. The governor signalled that any cut would depend on incoming data. Markets reacted calmly with bond yields moving only slightly. Economists expect the next decision in six weeks."),
        ("Stocks close higher as technology shares rally", "FinanceToday",
         "Major stock indexes closed higher as technology shares led a broad rally. Investors were encouraged by strong quarterly earnings from several large companies. Trading volume was above average for the session. Energy stocks lagged as oil prices dipped. Analysts remain divided on whether the rally can continue."),
        ("Startup funding rebounds in the third quarter", "VentureBrief",
         "Global startup funding rebounded in the third quarter after several weak periods. Investors poured money into artificial intelligence and climate technology firms. Average deal size grew by fifteen percent compared with last year. Early-stage investing remained subdued. Experts say a full recovery will take several more quarters."),
        ("Retail sales beat forecasts ahead of the holiday season", "EconWatch",
         "Retail sales rose more than expected last month, led by online purchases. Shoppers appear to be starting holiday spending earlier than in previous years. Clothing and electronics saw the largest gains. Economists cautioned that discounts may be inflating the numbers. Retailers are hiring seasonal staff at a faster pace."),
        ("Currency markets steady as dollar eases from recent highs", "ForexLine",
         "The dollar eased from recent highs against most major currencies. Traders pared bets on further aggressive rate moves. The euro and yen both gained modestly during the session. Commodity currencies were mixed. Strategists expect narrow trading ranges until the next policy meetings."),
    ],
    "global": [
        ("World leaders agree on new climate financing framework", "GlobalPress",
         "World leaders concluded a summit with a new framework for funding climate adaptation. Wealthy nations pledged to increase support for vulnerable countries. Negotiators described the talks as difficult but productive. Details on timelines will be finalised over the coming months. Environmental groups welcomed the deal while calling for faster action."),
        ("Major port reopens after weeks of storm damage", "WorldDesk",
         "A major shipping port reopened after storms damaged key cranes and docks. Crews worked around the clock to restore operations. Backlogged cargo vessels began unloading on Monday. Shipping firms expect delays to clear within two weeks. Local officials thanked workers and emergency teams."),
        ("International health agency reports decline in measles cases", "HealthGlobal",
         "An international health agency reported a decline in measles cases worldwide. Vaccination campaigns in several regions were credited for the drop. Officials warned that gaps in coverage remain in remote areas. Funding for outreach programs has been extended. The agency aims to eliminate the disease in more countries by the end of the decade."),
        ("Historic peace talks resume between regional rivals", "DiplomatNews",
         "Delegations from two long-time rivals resumed peace talks after a lengthy pause. Mediators said the atmosphere was constructive. Topics include border security and trade access. No breakthrough has been announced yet. Further rounds are scheduled for next month."),
        ("Researchers discover ancient settlement beneath desert sands", "ScienceWorld",
         "Archaeologists announced the discovery of an ancient settlement buried beneath desert sands. Satellite imaging helped locate the site before excavation began. Pottery and tools suggest the town thrived over three thousand years ago. The team plans a multi-year excavation. Findings may reshape understanding of early trade routes."),
    ],
    "sports": [
        ("Underdogs stun champions in dramatic overtime finish", "SportsCentral",
         "The underdogs stunned the reigning champions with a last-second goal in overtime. The winning strike came after a fast counterattack. Fans stormed the field in celebration. The coach praised the team's discipline and belief. The victory moves them into the semifinals."),
        ("Star sprinter breaks national record at season opener", "TrackNews",
         "A star sprinter broke the national record at the season opening meet. The new time shaved a tenth of a second off the previous mark. Conditions were ideal with a light tailwind. The athlete said the result came from a winter of hard training. Attention now turns to the upcoming world championships."),
        ("Veteran coach announces retirement after two decades", "GameDay",
         "A veteran coach announced retirement after twenty years leading the team. Under their guidance the club won five titles. Players and fans paid tribute at an emotional press event. A search for a successor has begun. The coach will remain involved as a club ambassador."),
        ("Young tennis talent reaches first major quarterfinal", "CourtSide",
         "A teenage tennis talent reached the quarterfinals of a major tournament for the first time. The player defeated a seeded opponent in straight sets. Commentators praised the powerful serve and calm temperament. The next match is against a former champion. Crowds have grown steadily throughout the week."),
        ("League approves new schedule to reduce player fatigue", "LeagueLine",
         "The league approved a revised schedule intended to reduce player fatigue. The change adds rest days between key fixtures. Medical experts supported the decision. Broadcasters will adjust slots accordingly. The new calendar starts next season."),
    ],
}


def _mk(category: str, i: int, title: str, source: str, content: str) -> dict:
    return {
        "id": hashlib.md5(f"mock-{category}-{i}".encode()).hexdigest()[:16],
        "title": title,
        "description": content.split(". ")[0] + ".",
        "content": content,
        "image_url": f"https://picsum.photos/seed/{category}{i}/600/360",
        "source": source,
        "category": category,
        "published_at": f"2026-12-{15 - i:02d}T0{i + 6}:30:00Z",
        "url": f"https://example.com/{category}/{i}",
    }


MOCK_ARTICLES: dict[str, list[dict]] = {
    cat: [_mk(cat, i, t, s, c) for i, (t, s, c) in enumerate(rows)] for cat, rows in _RAW.items()
}
