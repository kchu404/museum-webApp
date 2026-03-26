"use strict"
function navigation(){
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('data-target');

            document.querySelectorAll('section').forEach(sec => {
                sec.classList.remove('active');
            });

            //show selected sections 
            const targetSection = document.getElementById(targetId);
            if (targetSection){
                targetSection.classList.add('active');
            }
        });
    });
}
async function GetAboutText(){
    try{
        const response = await fetch("https://cws.auckland.ac.nz/museum/api/Intro", {
            headers:{"Accept":"application/json"}
        });
        if (!response.ok){
            throw new Error("Network response not ok");
        }
        const data = await response.json();

        document.getElementById("about-text").textContent = data;

    }catch (error){
        console.error("Error loading About section:", error);
    }

}


    const url = 'https://cws.auckland.ac.nz/museum/api/Artefacts';
    const container = document.getElementById('artefact-data');
    const searchBox = document.getElementById('search-box');

async function getArtefacts(searchTerm= ''){
    try{
        const endpoint = searchTerm.trim()? `${url}/${encodeURIComponent(searchTerm)}`
        : "https://cws.auckland.ac.nz/museum/api/AllArtefacts";
        console.log('Fetching from:', endpoint);

        const response = await fetch(endpoint);
        const artefacts = await response.json();
        renderArtefacts(artefacts);
    } catch (error){
        console.error('Error fetching artefacts', error);
    }
}
function renderArtefacts(artefacts){
    container.innerHTML = '';

    artefacts.forEach(artefact =>{
        const card = document.createElement('div');
        card.className = 'artefact-card';
        card.innerHTML = `
        <img src= "https://cws.auckland.ac.nz/museum/api/ArtefactImage/${artefact.id}" alt = "${artefact.title}" />
        <h3>${artefact.title}</h3>
        <p>${artefact.description}</p>
        `;
        container.appendChild(card);
    });
}

searchBox.addEventListener('input', (e) => {
    const searchTerm = e.target.value;
    console.log("user type:", searchTerm);
    getArtefacts(searchTerm);
});

function register(){
    document.getElementById('register-button').addEventListener('click', async () =>{
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        const message = document.getElementById('register-message');
        
        message.textContent = '';
        message.style.color = '';
        if (!username||!password){
            message.textContent = 'Please enter both username and password';
            message.style.color = 'red';
            return;
        }

        try{
            const response = await fetch('https://cws.auckland.ac.nz/museum/api/Register', {
                method: 'POST',
                headers: {'Content-Type': 'application/json',
                    'Accept':'text/plain'
                },
                body: JSON.stringify({username, password}),
            });
            
            const text = await response.text();
            console.log("Register status:", response.status);
            console.log("Register response: ", text);

            if (response.ok && text.trim().toLowerCase() === `user ${username} registered`){
                window.loggedInUser = {username, password};
                message.textContent = 'Registration successful!  ' + username + ' registered';
                message.style.color = 'green';
            
                //clear vaules of user and password after successful registration attempt
                document.getElementById('username').value = '';
                document.getElementById('password').value = '';
            } else{
                message.textContent = 'Registration failed: '+ text;
                message.style.color= 'red';
                
            }

        }catch (error){
            message.textContent = 'Error connecting to server.';
            message.style.color = 'red';
            console.error(error);
        }
    });
}

function showLoginModel(){
    if(typeof loginDialog.showModal == "function"){
        login.Dialog.showModel();
    } 

    document.getElementById('login-close').addEventListener('click', ()=>{
        document.getElementById('login-dialog').close();
    });
}

function showCommentMessage(username, comment){
    const messageBox = document.getElementById('thank-you-message');
    const dialog = document.getElementById('display-comment');

    messageBox.textContent = `Thank you, ${username}, for your comment: "${comment}"`;
    dialog.showModal();
}


function getComment(){

    const loginDialog = document.getElementById('login-dialog');
    const commentButton = document.getElementById('comment-button');
    const loginSubmit = document.getElementById('login-submit');
    const loginClose = document.getElementById('login-close');

    //show the login modal function 

    function showLoginModal(){
        loginDialog.showModal();
    }

    //close the modal 
    loginClose.addEventListener('click', ()=> {
        loginDialog.close();
    });

    //comment button 
    commentButton.addEventListener('click', () =>{
        const comment = document.getElementById('comments').value.trim();

        if (!comment){
            alert("Please enter a comment.")
            return;
        }

        //if user not logger in, display login modal 
        if(!window.loggedInUser){
            showLoginModal();
            return;
        }

        postComment(comment);

    });

    loginSubmit.addEventListener('click', async() => {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value.trim();

        if (!username ||!password){
            alert("Please enter username and password.");
            return;
        }
        //pub username and password in authorisation format
        const credentials = btoa(`${username}:${password}`);

    //log user in using user and password given    
    try{
        const response = await fetch('https://cws.auckland.ac.nz/museum/api/TestAuth', {
            method: 'GET',
            headers: {
                'Authorization': `Basic ${credentials}`,
                'Accept': 'text/plain'
            }
        });
            
        const text = await response.text();

        //check if login works and save user as loggen in user 
        if (response.ok){
            console.log("Login successful:", text);
            window.loggedInUser = {username, password};

            loginDialog.close();
            alert('login successful!');

            //if successful login, post comment 
            const comment = document.getElementById('comments').value.trim();
            if (comment){
                postComment(comment);
            }

        } else {
            alert("Login Failed: " + text);
        }

    }catch (err){
        console.error("Login error: ", err);
        alert("Error logging in.");
    }
});

async function postComment(comment){
    const credentials = btoa(`${window.loggedInUser.username}:${window.loggedInUser.password}`);
    try{
        const response = await fetch(`https://cws.auckland.ac.nz/museum/api/Comment?comment=${encodeURIComponent(comment)}`, {
            method:'POST',
            headers: {'Accept': 'text/plain',
                "Authorization": `Basic ${credentials}`
            },
            body: ''
        });

        const text = await response.text();
        console.log("Comment Reponse:", text);

        if (response.ok){
            showCommentMessage(window.loggedInUser.username, comment);
            document.getElementById('comments').value = '';
            document.querySelector("iframe").src += '';

            alert("Server Response: " + text);

        } else{
            alert("Failed to post comment: " + text);
        }
    }catch (err){
        console.error("Post comment error: ", err);
        alert("Error posting comment.");
    }
}
}
const eventContainer = document.getElementById('event-data');

async function getEventCount(){
    const response = await fetch('https://cws.auckland.ac.nz/museum/api/EventCount');
    const count = await response.text();
    return parseInt(count, 10);
}
//FETCH event details from endpoint and put response to json 
async function fetchEventDetails(id){
    const response = await fetch(`https://cws.auckland.ac.nz/museum/api/Event/${id}`);
    const text= await response.text();

    const event = {
    title: matchICSField(text, 'SUMMARY'),
    description: matchICSField(text, 'DESCRIPTION'),
    location: matchICSField(text, 'LOCATION'),
    start: parseICSTime(matchICSField(text, 'DTSTART')),
    end: parseICSTime(matchICSField(text, 'DTEND'))
    };

    return event;
}


// extract lines from ICS content
function matchICSField(icsText, fieldName) {
  const regex = new RegExp(`${fieldName}:(.+)`);
  const match = icsText.match(regex);
  return match ? match[1].trim() : '';
}

// Convert ICS date string to JavaScript Date
function parseICSTime(icsDateTime) {
  // Format: 20250909T020000Z
  const year = icsDateTime.slice(0, 4);
  const month = icsDateTime.slice(4, 6);
  const day = icsDateTime.slice(6, 8);
  const hour = icsDateTime.slice(9, 11);
  const minute = icsDateTime.slice(11, 13);

  return new Date(`${year}-${month}-${day}T${hour}:${minute}:00Z`);
}

function formatDateTime(date) {
  return date.toLocaleString();
}


//put response from event into html layout 
function createEventCard(event, id) {
  const card = document.createElement('div');
  card.className = 'event-card';

  card.innerHTML = `
    <h3>${event.title}</h3>
    <p><strong>Description:</strong> ${event.description}</p>
    <p><strong>Location:</strong> ${event.location}</p>
    <p><strong>Starts:</strong> ${formatDateTime(event.start)}</p>
    <p><strong>Ends:</strong> ${formatDateTime(event.end)}</p>
    <a href="https://cws.auckland.ac.nz/museum/api/Event/${id}" target="_blank" download>
      Add to Calendar
    </a>
  `;

  return card;
}

async function displayEvents() {
  try {
    const count = await getEventCount();

    for (let i = 0; i < count; i++) {
      const event = await fetchEventDetails(i);
      const card = createEventCard(event, i);
      eventContainer.appendChild(card);
    }
  } catch (error) {
    eventContainer.innerHTML = `<p>Error loading events. Please try again later.</p>`;
    console.error('Error fetching events:', error);
  }
}


//visits graph 
const svg = document.getElementById('visits-graph');
const rawData = document.getElementById('raw-data');
const legend = document.getElementById('legend');
const width = parseInt(svg.getAttribute('width'));
const height = parseInt(svg.getAttribute('height'));
const padding = 60;

async function getVisits(){
    const response = await fetch ('https://cws.auckland.ac.nz/museum/api/Log');
    const data = await response.json();
    return data;
}

function scale(value, minDomain, maxDomain, minRange, maxRange) {
  return minRange + ((value - minDomain) / (maxDomain - minDomain)) * (maxRange - minRange);
}

function parseDateString(dateStr) {
    const [day, month, year] = dateStr.split('/');
    return new Date(`${year}-${month}-${day}`);
}


function drawLine(data, key, color){
    key= key.trim();
    const values = data.map(d=> d[key]);

    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
 
    const points = data.map((d,i) => {
        const x = scale(i, 0, data.length - 1, padding, width - padding);
        const y = scale(d[key], minValue, maxValue, height - padding, padding);
        return `${x},${y}`;
    });

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    path.setAttribute('points', points.join(' '));
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', color);
    path.setAttribute('stroke-width', 2);
    svg.appendChild(path);
}

function drawAxes(data){
    const dates = data.map(d => parseDateString(d.date));
    const values = data.map(d => d.visits);

    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const minDate = Math.min(...dates.map(d => d.getTime()));
    const maxDate = Math.max(...dates.map(d => d.getTime()));

    // Draw Y axis (vertical line)
    const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    yAxis.setAttribute('x1', padding);
    yAxis.setAttribute('y1', padding);
    yAxis.setAttribute('x2', padding);
    yAxis.setAttribute('y2', height - padding);
    yAxis.setAttribute('stroke', 'black');
    yAxis.setAttribute('stroke-width', 1);
    svg.appendChild(yAxis);

    // Draw X axis (horizontal line)
    const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    xAxis.setAttribute('x1', padding);
    xAxis.setAttribute('y1', height - padding);
    xAxis.setAttribute('x2', width - padding);
    xAxis.setAttribute('y2', height - padding);
    xAxis.setAttribute('stroke', 'black');
    xAxis.setAttribute('stroke-width', 1);
    svg.appendChild(xAxis);

    const x1 = padding;
    const x2 = width- padding;
    const y = height - padding + 20;

    const xlabel1 = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    xlabel1.setAttribute('x', x1);
    xlabel1.setAttribute('y', y);
    xlabel1.textContent = new Date(minDate).toLocaleDateString();
    svg.appendChild(xlabel1);

    const xlabel2 = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    xlabel2.setAttribute('x', x2 - 80);
    xlabel2.setAttribute('y', y);
    xlabel2.textContent = new Date(maxDate).toLocaleDateString();
    svg.appendChild(xlabel2);

    const y1 = height - padding;
    const y2 = padding;

    const ylabelMin = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    ylabelMin.setAttribute('x', padding - 40);
    ylabelMin.setAttribute('y', y1);
    ylabelMin.textContent = minValue.toString();
    svg.appendChild(ylabelMin);

    const ylabelMax = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    ylabelMax.setAttribute('x',padding-40);
    ylabelMax.setAttribute('y', y2 + 10);
    ylabelMax.textContent = maxValue.toString();
    svg.appendChild(ylabelMax);
}

function addLegend() {
  legend.innerHTML = `
    <div class="legend-item"><span class="legend-color" style="background:green"></span>Total Visitors</div>
    <div class="legend-item"><span class="legend-color" style="background:blue"></span>First-time Visitors</div>
  `;
}

    async function makeGraph(){
        const data = await getVisits();
        const visitsData = data.map(item => `${item.visits}`);
        const firstData = data.map(item => `${item.firstTimeVisits}`);
        rawData.textContent = `${visitsData}\n${firstData}`;
        drawLine(data, 'visits', 'green');
        drawLine(data, 'firstTimeVisits', 'blue');
        drawAxes(data);
        addLegend();
}



window.addEventListener('DOMContentLoaded', () => {
    navigation();
    GetAboutText();
    getArtefacts();
    register();
    getComment();
    displayEvents();
    makeGraph();
    getVisits();
});
