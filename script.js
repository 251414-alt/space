const API_KEY = 'yEMSjqcNUHJpieRxyril2GedBnX1uiMzfCgJeaR3';

window.onload = () => {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('apodDate').value = today;
    getApodData();
    getAsteroidData(today);
};

// [기능 추가] 다크/라이트 모드 전환
function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
}

// [기능 추가] 7년치 데이터 중 랜덤 날짜 생성 (2019년 ~ 현재)
function getRandomApod() {
    const start = new Date();
    start.setFullYear(start.getFullYear() - 7); // 7년 전
    const end = new Date();
    
    // 시작일과 종료일 사이의 무작위 날짜 계산
    const randomDate = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
    const formattedDate = randomDate.toISOString().split('T')[0];
    
    document.getElementById('apodDate').value = formattedDate;
    getApodData();
}

// 기존 탭 전환 로직
function openTab(tabName) {
    const contents = document.querySelectorAll('.tab-content');
    const buttons = document.querySelectorAll('.tab-btn');
    contents.forEach(content => content.classList.remove('active'));
    buttons.forEach(btn => btn.classList.remove('active'));
    document.getElementById(tabName).classList.add('active');
    event.currentTarget.classList.add('active');
}

// APOD 데이터 가져오기
async function getApodData() {
    const date = document.getElementById('apodDate').value;
    const url = `https://api.nasa.gov/planetary/apod?api_key=${API_KEY}&date=${date}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        displayApod(data);
    } catch (error) {
        console.error("오류:", error);
    }
}

function displayApod(data) {
    const resultDiv = document.getElementById('apodResult');
    resultDiv.innerHTML = `
        <h2>${data.title}</h2>
        <p>날짜: ${data.date}</p>
        ${data.media_type === 'image' ? `<img src="${data.url}">` : `<p>비디오 형식입니다.</p>`}
        <p>${data.explanation}</p>
        <a href="${data.hdurl || data.url}" target="_blank" class="hd-btn">🚀 원본 고화질 보기</a>
    `;
}

// 소행성 데이터 가져오기
async function getAsteroidData(date) {
    const url = `https://api.nasa.gov/neo/rest/v1/feed?start_date=${date}&end_date=${date}&api_key=${API_KEY}`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        const asteroids = data.near_earth_objects[date];
        
        const listDiv = document.getElementById('asteroidList');
        listDiv.innerHTML = '';
        asteroids.forEach(neo => {
            const isHazard = neo.is_potentially_hazardous_asteroid;
            const item = document.createElement('div');
            item.className = `asteroid-item ${isHazard ? 'hazard' : ''}`;
            item.innerHTML = `
                <h4>☄️ ${neo.name}</h4>
                <p>크기: ${neo.estimated_diameter.meters.estimated_diameter_max.toFixed(1)}m</p>
                <p>속도: ${Math.round(neo.close_approach_data[0].relative_velocity.kilometers_per_hour).toLocaleString()}km/h</p>
                ${isHazard ? '<p style="color:red">⚠️ 위험 소행성!</p>' : '<p>✅ 안전함</p>'}
            `;
            listDiv.appendChild(item);
        });
    } catch (error) { console.error(error); }
}