const data = {
    airports: { "DAC": "DHAKA", "ZYL": "SYLHET", "CGP": "CHITTAGONG", "DMM": "DAMMAM", "JED": "JEDDAH", "RUH": "RIYADH", "DXB": "DUBAI", "AUH": "ABU DHABI", "DOH": "DOHA", "LHR": "LONDON", "JFK": "NEW YORK", "SIN": "SINGAPORE", "BKK": "BANGKOK", "KUL": "KUALA LUMPUR", "DEL": "DELHI", "BOM": "MUMBAI", "IST": "ISTANBUL", "CDG": "PARIS", "FRA": "FRANKFURT", "SYD": "SYDNEY" },
    airlines: { "EK": "EMIRATES", "QR": "QATAR AIRWAYS", "BS": "US-BANGLA", "SV": "SAUDIA", "TK": "TURKISH", "BG": "BIMAN BANGLADESH", "AI": "AIR INDIA", "SQ": "SINGAPORE AIR", "EY": "ETIHAD", "GF": "GULF AIR", "KU": "KUWAIT AIR", "WY": "OMAN AIR", "FZ": "FLYDUBAI", "G9": "AIR ARABIA", "UK": "VISTARA", "CX": "CATHAY PACIFIC", "BA": "BRITISH AIRWAYS", "AF": "AIR FRANCE", "LH": "LUFTHANSA", "MH": "MALAYSIA AIR" },
    classes: ["Y", "J", "F", "B", "M", "H", "K", "L", "Q", "T"]
};

let state = {
    isLoggedIn: false,
    lastRoute: { origin: "DAC", dest: "DXB" },
    pnr: { flights: [], names: [], contact: "", ticketing: "", receivedBy: "", payment: "", isSaved: false, isIssued: false, isVoided: false, isRefunded: false, isReissued: false, fareLoaded: false, ticketNumber: "" },
    lastSearch: []
};

function saveToDB(pnr) { localStorage.setItem('last_gds_pnr', JSON.stringify(pnr)); }
function loadFromDB() { const saved = localStorage.getItem('last_gds_pnr'); return saved ? JSON.parse(saved) : null; }

function login() {
    const user = document.getElementById('username').value;
    if (user) {
        state.isLoggedIn = true;
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('terminal-screen').style.display = 'flex';
        document.getElementById('command-input').focus();
        printToTerminal("SIGNED IN SUCCESSFULLY AS " + user.toUpperCase());
    } else { alert("Enter Office ID / Username"); }
}

const input = document.getElementById('command-input');
input.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        const cmd = this.value.toUpperCase().trim();
        this.value = '';
        processCommand(cmd);
    }
});

function printToTerminal(text, className = '') {
    const output = document.getElementById('output');
    const div = document.createElement('div');
    div.className = className;
    div.textContent = text;
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
}

function clearTerminal() {
    document.getElementById('output').innerHTML = 'AMADEUS GDS - READY\n--------------------------------------------------';
}

function processCommand(cmd) {
    printToTerminal("> " + cmd);

    if (cmd === 'IG') {
        saveToDB(state.pnr);
        state.pnr = { flights: [], names: [], contact: "", ticketing: "", receivedBy: "", payment: "", isSaved: false, isIssued: false, isVoided: false, isRefunded: false, isReissued: false, fareLoaded: false, ticketNumber: "" };
        clearTerminal();
        printToTerminal("--- TRANSACTION IGNORED ---");
        return;
    }

    if (cmd === 'RT') {
        if (state.pnr.flights.length === 0) {
            const saved = loadFromDB();
            if (saved) { state.pnr = saved; printToTerminal("--- PNR RETRIEVED FROM DATABASE ---"); }
        }
        displayPNR();
        return;
    }

    if (cmd === 'IR') {
        const saved = loadFromDB();
        if (saved) { state.pnr = saved; printToTerminal("--- IGNORED AND RETRIEVED ---"); displayPNR(); }
        else { printToTerminal("--- TRANSACTION IGNORED ---"); }
        return;
    }

    if (cmd.startsWith('AN')) { handleAN(cmd); return; }
    if (cmd.startsWith('FQD')) { handleFQD(cmd); return; }
    if (cmd.startsWith('SS')) { handleSS(cmd); return; }
    if (cmd.startsWith('NM')) { handleNM(cmd); return; }
    if (cmd.startsWith('AP')) { handleAP(cmd); return; }
    if (cmd === 'TKOK') { state.pnr.ticketing = "OK"; printToTerminal("OK - TICKETING SET"); return; }
    if (cmd.startsWith('FPD')) { state.pnr.payment = cmd.substring(3).trim() || "CASH"; printToTerminal("OK - PAYMENT ADDED"); return; }
    if (cmd.startsWith('RF')) { state.pnr.receivedBy = cmd.substring(2) || "AGENT"; printToTerminal("OK - RECEIVED BY " + state.pnr.receivedBy); return; }

    if (cmd === 'ER') {
        if (state.pnr.flights.length > 0 && state.pnr.names.length > 0) {
            state.pnr.isSaved = true;
            saveToDB(state.pnr);
            printToTerminal("--- PNR SAVED ---");
            displayPNR();
        } else { printToTerminal("ERROR: NAMES/FLIGHTS MISSING", "error"); }
        return;
    }

    if (cmd === 'FXP' || cmd === 'FQB') {
        if (state.pnr.flights.length > 0) {
            state.pnr.fareLoaded = true;
            printToTerminal(`FARE QUOTED: USD ${(Math.random()*500+400).toFixed(2)}`);
            printToTerminal("OK - FARE LOADED");
        } else { printToTerminal("ERROR: NO FLIGHTS", "error"); }
        return;
    }

    if (cmd === 'TTP') {
        if (state.pnr.flights.length > 0 && state.pnr.names.length > 0) {
            state.pnr.isIssued = true;
            state.pnr.ticketNumber = "0" + Math.floor(Math.random()*999999999999);
            saveToDB(state.pnr);
            printToTerminal("OK - TICKET ISSUED: " + state.pnr.ticketNumber);
        } else { printToTerminal("ERROR: INCOMPLETE PNR", "error"); }
        return;
    }

    if (cmd === 'TTP/RT') {
        if (state.pnr.isIssued && !state.pnr.isVoided && !state.pnr.isRefunded) {
            state.pnr.isReissued = true;
            state.pnr.ticketNumber = "0" + Math.floor(Math.random()*999999999999);
            saveToDB(state.pnr);
            printToTerminal("--- TICKET RE-ISSUE SUCCESSFUL ---");
        } else { printToTerminal("ERROR: RE-ISSUE NOT POSSIBLE", "error"); }
        return;
    }

    if (cmd === 'TRF') {
        if (state.pnr.isIssued && !state.pnr.isVoided && !state.pnr.isRefunded) {
            state.pnr.isRefunded = true;
            saveToDB(state.pnr);
            printToTerminal("--- REFUND PROCESSED SUCCESSFULLY ---");
        } else { printToTerminal("ERROR: REFUND NOT POSSIBLE", "error"); }
        return;
    }

    if (cmd === 'TTR/P' || cmd === 'TWD') {
        if (state.pnr.isIssued) { printTicket(); }
        else { printToTerminal("ERROR: NO TICKET", "error"); }
        return;
    }

    if (cmd === 'TRNC') {
        if (state.pnr.isIssued && !state.pnr.isVoided) {
            state.pnr.isVoided = true;
            saveToDB(state.pnr);
            printToTerminal("OK - TICKET VOIDED");
        } else { printToTerminal("ERROR: NOT FOUND", "error"); }
        return;
    }

    if (cmd.startsWith('XI')) {
        const idx = parseInt(cmd.substring(2)) - 1;
        if (state.pnr.flights[idx]) { state.pnr.flights.splice(idx, 1); printToTerminal("OK - DELETED"); }
        else { printToTerminal("ERROR: INVALID", "error"); }
        return;
    }

    if (cmd === 'HELP') { printToTerminal("COMMANDS: AN, FQD, SS, NM, AP, TKOK, RF, ER, FXP, TTP, TTP/RT, TRF, TWD, TRNC, RT, IR, IG"); return; }

    printToTerminal("INVALID COMMAND", "error");
}

function handleFQD(cmd) {
    let origin, dest;
    const match = cmd.match(/FQD\s*([A-Z]{3})\s*([A-Z]{3})/);
    if (match) { origin = match[1]; dest = match[2]; state.lastRoute = { origin, dest }; }
    else { origin = state.lastRoute.origin; dest = state.lastRoute.dest; }
    printToTerminal(`--- FARE: ${origin}-${dest} ---`);
    printToTerminal(`EK  Y  USD  ${Math.floor(Math.random()*300)+200}.00`);
}

function handleAN(cmd) {
    const match = cmd.match(/AN\s*(\d{2}[A-Z]{3})\s*([A-Z]{3})\s*([A-Z]{3})/);
    if (!match) { printToTerminal("FORMAT: AN 25JUN DACDXB", "error"); return; }
    const date = match[1], origin = match[2], dest = match[3];
    state.lastRoute = { origin, dest };
    printToTerminal(`** AVAILABILITY ** ${origin}/${dest} - ${date}`);
    state.lastSearch = [];
    for (let i = 1; i <= 5; i++) {
        const al = "EK";
        const flight = { id: i, airline: al, flightNum: al + (Math.floor(Math.random()*900)+100), origin, dest, date, depTime: "1440", arrTime: "1840", classes: data.classes.map(c => c + "9") };
        state.lastSearch.push(flight);
        printToTerminal(`${i}  ${flight.flightNum}  ${flight.classes.slice(0,5).join(' ')}  ${origin}${dest}  1440  1840`);
    }
}

function handleSS(cmd) {
    const match = cmd.match(/SS(\d)([A-Z])(\d)/);
    if (match && state.lastSearch[match[3]-1]) {
        const flight = state.lastSearch[match[3]-1];
        state.pnr.flights.push({ ...flight, selectedClass: match[2], seats: match[1] });
        printToTerminal(`OK - SELECTED ${flight.flightNum}`);
    } else { printToTerminal("INVALID SS", "error"); }
}

function handleNM(cmd) { const name = cmd.substring(2); if (name) { state.pnr.names.push(name); printToTerminal(`OK - NAME ${name} ADDED`); } }
function handleAP(cmd) { state.pnr.contact = cmd.substring(2); printToTerminal("OK - CONTACT ADDED"); }

function displayPNR() {
    printToTerminal("--- CURRENT PNR ---");
    state.pnr.names.forEach((n, i) => printToTerminal(`${i+1}. ${n}`));
    state.pnr.flights.forEach((f, i) => printToTerminal(`${i+1}  ${f.flightNum} ${f.selectedClass} ${f.date} ${f.origin}${f.dest} HK${f.seats}`));
    let status = "OK";
    if (state.pnr.isVoided) status = "VOIDED";
    if (state.pnr.isRefunded) status = "REFUNDED";
    if (state.pnr.isReissued) status = "RE-ISSUED";
    if (state.pnr.isIssued) printToTerminal(`TICKET: ${state.pnr.ticketNumber} (${status})`);
}

function printTicket() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const pnr = state.pnr;
    const issueDate = new Date().toLocaleDateString();
    let status = "CONFIRMED";
    if (pnr.isVoided) status = "VOIDED";
    if (pnr.isRefunded) status = "REFUNDED";
    if (pnr.isReissued) status = "RE-ISSUED";

    // Header Design
    doc.setFillColor(0, 51, 153); // Dark Blue
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("ELECTRONIC TICKET RECEIPT", 15, 25);
    
    // Passenger Info Box
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text("PASSENGER NAME:", 15, 55);
    doc.setFont("helvetica", "normal");
    doc.text(pnr.names[0] || "N/A", 60, 55);
    
    doc.setFont("helvetica", "bold");
    doc.text("TICKET NUMBER:", 15, 65);
    doc.setFont("helvetica", "normal");
    doc.text(pnr.ticketNumber, 60, 65);

    doc.setFont("helvetica", "bold");
    doc.text("STATUS:", 15, 75);
    doc.setTextColor(status === "CONFIRMED" ? [0, 153, 0] : [204, 0, 0]);
    doc.text(status, 60, 75);
    doc.setTextColor(0, 0, 0);

    doc.setFont("helvetica", "bold");
    doc.text("DATE OF ISSUE:", 120, 55);
    doc.setFont("helvetica", "normal");
    doc.text(issueDate, 160, 55);

    // Table Header
    doc.setFillColor(240, 240, 240);
    doc.rect(15, 90, 180, 10, 'F');
    doc.setFont("helvetica", "bold");
    doc.text("FLIGHT", 20, 97);
    doc.text("FROM/TO", 60, 97);
    doc.text("DATE", 120, 97);
    doc.text("CLASS", 160, 97);

    // Flight Details
    let y = 110;
    pnr.flights.forEach(f => {
        doc.setFont("helvetica", "normal");
        doc.text(f.flightNum, 20, y);
        doc.text(`${f.origin}-${f.dest}`, 60, y);
        doc.text(f.date, 120, y);
        doc.text(f.selectedClass, 160, y);
        y += 10;
    });

    // Footer
    doc.setDrawColor(0, 51, 153);
    doc.line(15, 180, 195, 180);
    doc.setFontSize(10);
    doc.text("Thank you for choosing Amadeus GDS Simulator. This is a training document.", 15, 190);
    doc.text("For support, visit: https://github.com/zisanzisan017-cyber/Gds", 15, 195);

    doc.save(`Ticket_${pnr.ticketNumber}.pdf`);
    printToTerminal("OK - PDF TICKET DOWNLOADED");
}
