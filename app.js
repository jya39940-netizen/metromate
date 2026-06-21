// Metro Mate Application Logic - Static Version for GitHub Pages

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------
    // Embedded Datasets (replacing SQLite DB)
    // -------------------------------------------------------------
    const lines = [
        {
            line_id: 2,
            line_name: "2호선",
            color: "#00b140",
            stations: [
                { station_id: 1, station_name: "강남", sequence: 1 },
                { station_id: 2, station_name: "역삼", sequence: 2 },
                { station_id: 3, station_name: "선릉", sequence: 3 },
                { station_id: 4, station_name: "삼성", sequence: 4 },
                { station_id: 5, station_name: "종합운동장", sequence: 5 },
                { station_id: 6, station_name: "잠실", sequence: 6 },
                { station_id: 7, station_name: "신도림", sequence: 7 },
                { station_id: 8, station_name: "홍대입구", sequence: 8 },
                { station_id: 9, station_name: "신촌", sequence: 9 },
                { station_id: 10, station_name: "사당", sequence: 10 },
                { station_id: 19, station_name: "대림", sequence: 11 }
            ]
        },
        {
            line_id: 4,
            line_name: "4호선",
            color: "#00a2d1",
            stations: [
                { station_id: 11, station_name: "서울역", sequence: 1 },
                { station_id: 12, station_name: "회현", sequence: 2 },
                { station_id: 13, station_name: "명동", sequence: 3 },
                { station_id: 14, station_name: "충무로", sequence: 4 },
                { station_id: 15, station_name: "동대문역사문화공원", sequence: 5 },
                { station_id: 16, station_name: "동대문", sequence: 6 },
                { station_id: 17, station_name: "혜화", sequence: 7 },
                { station_id: 18, station_name: "이수", sequence: 8 },
                { station_id: 10, station_name: "사당", sequence: 9 }
            ]
        },
        {
            line_id: 7,
            line_name: "7호선",
            color: "#707a23",
            stations: [
                { station_id: 20, station_name: "가산디지털단지", sequence: 1 },
                { station_id: 19, station_name: "대림", sequence: 2 },
                { station_id: 7, station_name: "신도림", sequence: 3 },
                { station_id: 18, station_name: "이수", sequence: 4 },
                { station_id: 21, station_name: "고속터미널", sequence: 5 },
                { station_id: 22, station_name: "건대입구", sequence: 6 },
                { station_id: 23, station_name: "노원", sequence: 7 }
            ]
        }
    ];

    const transfersData = [
        // Sadang: Line 2 <-> Line 4
        { station_id: 10, station_name: "사당", from_line_id: 2, to_line_id: 4, recommended_car: 7, recommended_door: 4 },
        { station_id: 10, station_name: "사당", from_line_id: 4, to_line_id: 2, recommended_car: 5, recommended_door: 2 },
        // Isu: Line 4 <-> Line 7
        { station_id: 18, station_name: "이수", from_line_id: 4, to_line_id: 7, recommended_car: 3, recommended_door: 1 },
        { station_id: 18, station_name: "이수", from_line_id: 7, to_line_id: 4, recommended_car: 6, recommended_door: 3 },
        // Daelim: Line 2 <-> Line 7
        { station_id: 19, station_name: "대림", from_line_id: 2, to_line_id: 7, recommended_car: 2, recommended_door: 3 },
        { station_id: 19, station_name: "대림", from_line_id: 7, to_line_id: 2, recommended_car: 8, recommended_door: 1 }
    ];

    const exitsData = [
        // Sadang Line 2 exits
        { station_id: 10, line_id: 2, exit_no: "1번", recommended_car: 2, recommended_door: 1 },
        { station_id: 10, line_id: 2, exit_no: "2번", recommended_car: 3, recommended_door: 2 },
        { station_id: 10, line_id: 2, exit_no: "3번", recommended_car: 4, recommended_door: 3 },
        { station_id: 10, line_id: 2, exit_no: "4번", recommended_car: 10, recommended_door: 4 },
        // Sadang Line 4 exits
        { station_id: 10, line_id: 4, exit_no: "7번", recommended_car: 1, recommended_door: 1 },
        { station_id: 10, line_id: 4, exit_no: "8번", recommended_car: 3, recommended_door: 4 },
        { station_id: 10, line_id: 4, exit_no: "9번", recommended_car: 5, recommended_door: 2 },
        // Gangnam exits (Line 2)
        { station_id: 1, line_id: 2, exit_no: "10번", recommended_car: 5, recommended_door: 1 },
        { station_id: 1, line_id: 2, exit_no: "11번", recommended_car: 6, recommended_door: 2 },
        { station_id: 1, line_id: 2, exit_no: "12번", recommended_car: 8, recommended_door: 4 },
        { station_id: 1, line_id: 2, exit_no: "1번", recommended_car: 1, recommended_door: 3 },
        // Seoul Station exits (Line 4)
        { station_id: 11, line_id: 4, exit_no: "1번", recommended_car: 10, recommended_door: 4 },
        { station_id: 11, line_id: 4, exit_no: "2번", recommended_car: 8, recommended_door: 2 },
        { station_id: 11, line_id: 4, exit_no: "9번", recommended_car: 3, recommended_door: 3 }
    ];

    // -------------------------------------------------------------
    // Helper: Deterministic Hash function (replacing python hashlib)
    // -------------------------------------------------------------
    function getHashCode(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return Math.abs(hash);
    }

    function getBaseCongestion(trainNo, carNo) {
        let val = getHashCode(`${trainNo}-${carNo}`) % 100;
        const currentHour = new Date().getHours();
        if ([8, 9, 18, 19].includes(currentHour)) {
            val = Math.min(100, val + 25);
        } else {
            val = Math.max(10, val - 15);
        }
        return val;
    }

    function getCongestionLabel(score) {
        if (score >= 80) return "매우 혼잡";
        else if (score >= 55) return "혼잡";
        else if (score >= 30) return "보통";
        else return "여유";
    }

    function getBaseCoolingScore(trainNo, carNo) {
        return (getHashCode(`${trainNo}-${carNo}-cooling`) % 40) + 60; // 60 to 100
    }

    // -------------------------------------------------------------
    // State
    // -------------------------------------------------------------
    let currentUser = null;
    let selectedLineId = null;
    let selectedStationId = null;
    
    // -------------------------------------------------------------
    // Elements
    // -------------------------------------------------------------
    const selectLine = document.getElementById('select-line');
    const selectStation = document.getElementById('select-station');
    const inputTrainNo = document.getElementById('input-train-no');
    const btnRefreshTrain = document.getElementById('btn-refresh-train');
    
    // Auth elements
    const btnAuthAction = document.getElementById('btn-auth-action');
    const userWelcome = document.getElementById('user-welcome');
    const modalAuth = document.getElementById('modal-auth');
    const btnCloseAuth = document.getElementById('btn-close-auth');
    const formAuth = document.getElementById('form-auth');
    const tabLoginBtn = document.getElementById('tab-login-btn');
    const tabRegisterBtn = document.getElementById('tab-register-btn');
    const authModalTitle = document.getElementById('auth-modal-title');
    const btnAuthSubmit = document.getElementById('btn-auth-submit');
    const authUsernameInput = document.getElementById('auth-username');
    const authPasswordInput = document.getElementById('auth-password');
    let authMode = 'login'; // 'login' or 'register'
    
    // Tab switching
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    // Congestion elements
    const congestionEmpty = document.getElementById('congestion-empty');
    const congestionVisualCard = document.getElementById('congestion-visual-card');
    const congestionTrainBadge = document.getElementById('congestion-train-badge');
    const congestionCars = document.getElementById('congestion-cars');
    const congestionRecommendation = document.getElementById('congestion-recommendation');
    
    // Cooling elements
    const coolingEmpty = document.getElementById('cooling-empty');
    const coolingVisualCard = document.getElementById('cooling-visual-card');
    const coolestCarDisplay = document.getElementById('coolest-car-display');
    const coolestTempDisplay = document.getElementById('coolest-temp-display');
    const coolingRanks = document.getElementById('cooling-ranks');
    const coolingCarsVisual = document.getElementById('cooling-cars-visual');
    
    // Transfer elements
    const transferFromInput = document.getElementById('transfer-from');
    const transferToInput = document.getElementById('transfer-to');
    const btnFindTransfer = document.getElementById('btn-find-transfer');
    const transferStationsList = document.getElementById('transfer-stations-list');
    const transferResult = document.getElementById('transfer-result');
    const routeStart = document.getElementById('route-start');
    const routeTransferStation = document.getElementById('route-transfer-station');
    const routeEnd = document.getElementById('route-end');
    const transferCarNum = document.getElementById('transfer-car-num');
    const transferDoorNum = document.getElementById('transfer-door-num');
    const transferDesc = document.getElementById('transfer-desc');
    const transferMarkerCar = document.getElementById('transfer-marker-car');
    
    // Exit elements
    const exitSelectStation = document.getElementById('exit-select-station');
    const exitSelectLine = document.getElementById('exit-select-line');
    const exitSelectNo = document.getElementById('exit-select-no');
    const exitResult = document.getElementById('exit-result');
    const exitCarNum = document.getElementById('exit-car-num');
    const exitDoorNum = document.getElementById('exit-door-num');
    const exitDesc = document.getElementById('exit-desc');
    
    // Report elements
    const reportLoginNeeded = document.getElementById('report-login-needed');
    const formReport = document.getElementById('form-report');
    const btnBarrierLogin = document.getElementById('btn-barrier-login');
    const reportLine = document.getElementById('report-line');
    const reportStation = document.getElementById('report-station');
    const reportTrainNo = document.getElementById('report-train-no');
    const reportCar = document.getElementById('report-car');
    const reportComment = document.getElementById('report-comment');
    
    // Toast container
    const toastContainer = document.getElementById('toast-container');

    // -------------------------------------------------------------
    // LocalStorage Helper APIs (Replacing Backend REST routes)
    // -------------------------------------------------------------
    function getLocalUsers() {
        return JSON.parse(localStorage.getItem('metro_mate_users') || '[]');
    }

    function saveLocalUsers(users) {
        localStorage.setItem('metro_mate_users', JSON.stringify(users));
    }

    function getLocalReports() {
        return JSON.parse(localStorage.getItem('metro_mate_reports') || '[]');
    }

    function saveLocalReports(reports) {
        localStorage.setItem('metro_mate_reports', JSON.stringify(reports));
    }

    function checkLoginStatus() {
        const sessionUser = localStorage.getItem('metro_mate_session');
        if (sessionUser) {
            currentUser = sessionUser;
            userWelcome.innerHTML = `<strong>${currentUser}</strong>님 반갑습니다`;
            userWelcome.classList.remove('hidden');
            btnAuthAction.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i> 로그아웃';
            
            // Show report form, hide login warning
            reportLoginNeeded.classList.add('hidden');
            formReport.classList.remove('hidden');
        } else {
            currentUser = null;
            userWelcome.classList.add('hidden');
            btnAuthAction.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> 로그인';
            
            // Show login warning, hide report form
            reportLoginNeeded.classList.remove('hidden');
            formReport.classList.add('hidden');
        }
    }

    // Initialize UI Dropdowns
    function initSubwayData() {
        // Clear options
        selectLine.innerHTML = '<option value="">노선을 선택하세요</option>';
        reportLine.innerHTML = '<option value="">노선 선택</option>';
        exitSelectStation.innerHTML = '<option value="">역을 선택하세요</option>';
        
        // Setup unique stations list for datalist & exit station select
        const uniqueStations = new Map();
        
        lines.forEach(line => {
            // Line dropdowns
            const opt1 = document.createElement('option');
            opt1.value = line.line_id;
            opt1.text = line.line_name;
            selectLine.appendChild(opt1);
            
            const opt2 = opt1.cloneNode(true);
            reportLine.appendChild(opt2);
            
            line.stations.forEach(station => {
                uniqueStations.set(station.station_name, station.station_id);
            });
        });
        
        // Populate Datalist for Transfer Search & Exit Station dropdown
        transferStationsList.innerHTML = '';
        uniqueStations.forEach((id, name) => {
            const opt = document.createElement('option');
            opt.value = name;
            transferStationsList.appendChild(opt);
            
            const optExit = document.createElement('option');
            optExit.value = id;
            optExit.text = name;
            exitSelectStation.appendChild(optExit);
        });
    }

    checkLoginStatus();
    initSubwayData();

    // -------------------------------------------------------------
    // Core Selection Controls Logic
    // -------------------------------------------------------------
    selectLine.addEventListener('change', () => {
        selectedLineId = selectLine.value;
        selectStation.innerHTML = '<option value="">역을 선택하세요</option>';
        selectStation.disabled = true;
        
        if (selectedLineId) {
            const line = lines.find(l => l.line_id == selectedLineId);
            if (line) {
                line.stations.forEach(station => {
                    const opt = document.createElement('option');
                    opt.value = station.station_id;
                    opt.text = station.station_name;
                    selectStation.appendChild(opt);
                });
                selectStation.disabled = false;
            }
        }
        updateDashboardData();
    });
    
    selectStation.addEventListener('change', () => {
        selectedStationId = selectStation.value;
        updateDashboardData();
    });
    
    inputTrainNo.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            updateDashboardData();
        }
    });
    
    btnRefreshTrain.addEventListener('click', () => {
        updateDashboardData();
    });

    // -------------------------------------------------------------
    // Dashboard Data Calculation and Rendering
    // -------------------------------------------------------------
    function updateDashboardData() {
        if (!selectedLineId || !selectedStationId) {
            congestionEmpty.classList.remove('hidden');
            congestionVisualCard.classList.add('hidden');
            
            coolingEmpty.classList.remove('hidden');
            coolingVisualCard.classList.add('hidden');
            return;
        }
        
        const trainNo = inputTrainNo.value.trim() || '2042';
        const activeTab = document.querySelector('.tab-btn.active').dataset.tab;
        
        if (activeTab === 'tab-congestion' || activeTab === 'tab-report') {
            calculateAndRenderCongestion(selectedLineId, selectedStationId, trainNo);
        }
        if (activeTab === 'tab-cooling') {
            calculateAndRenderCooling(selectedLineId, selectedStationId, trainNo);
        }
    }
    
    function calculateAndRenderCongestion(lineId, stationId, trainNo) {
        congestionEmpty.classList.add('hidden');
        congestionVisualCard.classList.remove('hidden');
        
        const numCars = (lineId == 7) ? 8 : 10;
        
        // Find recent reports (within last 30 mins)
        const reports = getLocalReports();
        const thirtyMins = 30 * 60 * 1000;
        const now = Date.now();
        
        const recentReports = reports.filter(r => 
            r.line_id == lineId &&
            r.station_id == stationId &&
            r.train_no === trainNo &&
            (now - new Date(r.timestamp).getTime()) < thirtyMins
        );
        
        // Build report adjustments
        const reportMap = {};
        recentReports.forEach(r => {
            if (!reportMap[r.car_no]) reportMap[r.car_no] = [];
            reportMap[r.car_no].push(r.report_type);
        });
        
        const carData = [];
        for (let car = 1; car <= numCars; car++) {
            let baseScore = getBaseCongestion(trainNo, car);
            
            // Adjust with reports
            if (reportMap[car]) {
                reportMap[car].forEach(rtype => {
                    if (rtype === 'congestion_crowded') baseScore = Math.min(100, baseScore + 25);
                    else if (rtype === 'congestion_relaxed') baseScore = Math.max(0, baseScore - 25);
                });
            }
            
            carData.push({
                car_no: car,
                score: baseScore,
                label: getCongestionLabel(baseScore)
            });
        }
        
        const lineName = lines.find(l => l.line_id == lineId)?.line_name || '';
        congestionTrainBadge.innerText = `${lineName} #${trainNo} 열차`;
        
        // Find least crowded car
        let leastCrowdedCar = carData[0];
        carData.forEach(car => {
            if (car.score < leastCrowdedCar.score) leastCrowdedCar = car;
        });
        
        const optimalCars = carData.filter(car => car.score === leastCrowdedCar.score).map(car => car.car_no);
        congestionRecommendation.innerHTML = `현재 가장 여유로운 칸은 <strong>${optimalCars.join(', ')}호차</strong>입니다.`;
        
        // Render cars
        congestionCars.innerHTML = '';
        carData.forEach(car => {
            const carNode = document.createElement('div');
            carNode.className = 'train-car-node';
            
            if (car.label === '매우 혼잡') carNode.classList.add('status-very-crowded');
            else if (car.label === '혼잡') carNode.classList.add('status-crowded');
            else if (car.label === '보통') carNode.classList.add('status-normal');
            else carNode.classList.add('status-relaxed');
            
            if (optimalCars.includes(car.car_no)) {
                carNode.classList.add('rec-active');
            }
            
            carNode.innerHTML = `
                <div class="car-num">${car.car_no}호차</div>
                <div class="car-label">${car.label}</div>
            `;
            carNode.title = `혼잡 점수: ${car.score}/100`;
            congestionCars.appendChild(carNode);
        });
    }
    
    function calculateAndRenderCooling(lineId, stationId, trainNo) {
        coolingEmpty.classList.add('hidden');
        coolingVisualCard.classList.remove('hidden');
        
        const numCars = (lineId == 7) ? 8 : 10;
        
        // Find recent reports (within last 30 mins)
        const reports = getLocalReports();
        const thirtyMins = 30 * 60 * 1000;
        const now = Date.now();
        
        const recentReports = reports.filter(r => 
            r.line_id == lineId &&
            r.train_no === trainNo &&
            (now - new Date(r.timestamp).getTime()) < thirtyMins
        );
        
        const reportMap = {};
        recentReports.forEach(r => {
            if (!reportMap[r.car_no]) reportMap[r.car_no] = [];
            reportMap[r.car_no].push(r.report_type);
        });
        
        const carData = [];
        for (let car = 1; car <= numCars; car++) {
            let score = getBaseCoolingScore(trainNo, car);
            
            if (reportMap[car]) {
                reportMap[car].forEach(rtype => {
                    if (rtype === 'cooling_very_cool') score = Math.min(100, score + 15);
                    else if (rtype === 'cooling_weak') score = Math.max(0, score - 25);
                });
            }
            
            // Map score (0-100) to temp (18.0°C to 26.0°C)
            const temp = Math.round((26.0 - (score / 100.0) * 8.0) * 10) / 10;
            
            carData.push({
                car_no: car,
                score: score,
                temperature: temp
            });
        }
        
        // Sort ranked coolest cars
        const sortedCars = [...carData].sort((a, b) => b.score - a.score);
        const coolestCar = sortedCars[0].car_no;
        
        coolestCarDisplay.innerText = `${coolestCar}호차`;
        coolestTempDisplay.innerText = `${sortedCars[0].temperature}°C`;
        
        // Render ranks
        coolingRanks.innerHTML = '';
        sortedCars.forEach((car, index) => {
            const rankItem = document.createElement('div');
            rankItem.className = 'rank-item';
            rankItem.innerHTML = `
                <div style="display: flex; align-items: center; gap: 12px;">
                    <span class="rank-num-badge">${index + 1}</span>
                    <span class="rank-car">${car.car_no}호차</span>
                </div>
                <span class="rank-temp">${car.temperature}°C</span>
            `;
            coolingRanks.appendChild(rankItem);
        });
        
        // Render mini-train visual (sorted by car number sequentially)
        const sequentialCars = [...carData].sort((a, b) => a.car_no - b.car_no);
        coolingCarsVisual.innerHTML = '';
        sequentialCars.forEach(car => {
            const carNode = document.createElement('div');
            carNode.className = 'train-car-node';
            
            let tempClass = 'status-relaxed'; // cool
            let fanSpeedClass = 'fan-fast';
            
            if (car.temperature > 23.5) {
                tempClass = 'status-crowded'; // warm
                fanSpeedClass = 'fan-slow';
            } else if (car.temperature > 21.5) {
                tempClass = 'status-normal'; // normal
                fanSpeedClass = '';
            }
            
            carNode.classList.add(tempClass);
            if (car.car_no === coolestCar) {
                carNode.classList.add('rec-active');
            }
            
            carNode.innerHTML = `
                <div class="car-num" style="font-size: 10px;">${car.car_no}호차</div>
                <i class="fa-solid fa-spinner fan-icon ${fanSpeedClass}"></i>
            `;
            carNode.title = `설정 온도: ${car.temperature}°C`;
            coolingCarsVisual.appendChild(carNode);
        });
    }

    // -------------------------------------------------------------
    // Tab switching
    // -------------------------------------------------------------
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            const targetPane = document.getElementById(btn.dataset.tab);
            targetPane.classList.add('active');
            
            updateDashboardData();
        });
    });

    // -------------------------------------------------------------
    // Transfer calculation (client-side implementation)
    // -------------------------------------------------------------
    btnFindTransfer.addEventListener('click', () => {
        const fromVal = transferFromInput.value.trim();
        const toVal = transferToInput.value.trim();
        
        if (!fromVal || !toVal) {
            showToast("출발역과 도착역을 입력하세요.", "error");
            return;
        }
        
        // Find stations
        let fromStation = null;
        let toStation = null;
        
        lines.forEach(line => {
            line.stations.forEach(s => {
                if (s.station_name === fromVal) fromStation = s;
                if (s.station_name === toVal) toStation = s;
            });
        });
        
        if (!fromStation || !toStation) {
            showToast("존재하지 않는 지하철역이 포함되어 있습니다.", "error");
            transferResult.classList.add('hidden');
            return;
        }
        
        // Check shared lines
        const fromLines = new Set(lines.filter(l => l.stations.some(s => s.station_name === fromVal)).map(l => l.line_id));
        const toLines = new Set(lines.filter(l => l.stations.some(s => s.station_name === toVal)).map(l => l.line_id));
        
        const sharedLines = [...fromLines].filter(id => toLines.has(id));
        
        if (sharedLines.length > 0) {
            transferResult.classList.remove('hidden');
            routeStart.innerText = fromVal;
            routeTransferStation.innerText = "직통 노선";
            routeEnd.innerText = toVal;
            
            transferCarNum.innerText = "-";
            transferDoorNum.innerText = "-";
            
            const lineName = lines.find(l => l.line_id === sharedLines[0])?.line_name || '';
            transferDesc.innerHTML = `<i class="fa-solid fa-circle-check icon-accent"></i> [${lineName}] 직통 경로입니다. 환승이 필요하지 않습니다.`;
            transferMarkerCar.classList.add('hidden');
            return;
        }
        
        // Check for transfer stations
        // Find transfer points where station is on a line in fromLines and on a line in toLines
        let transferPoint = null;
        for (const t of transfersData) {
            if (fromLines.has(t.from_line_id) && toLines.has(t.to_line_id)) {
                transferPoint = t;
                break;
            }
        }
        
        if (transferPoint) {
            transferResult.classList.remove('hidden');
            routeStart.innerText = fromVal;
            routeTransferStation.innerText = `${transferPoint.station_name}역 환승`;
            routeEnd.innerText = toVal;
            
            transferCarNum.innerText = transferPoint.recommended_car;
            transferDoorNum.innerText = transferPoint.recommended_door;
            
            const fromLineName = lines.find(l => l.line_id === transferPoint.from_line_id)?.line_name || '';
            const toLineName = lines.find(l => l.line_id === transferPoint.to_line_id)?.line_name || '';
            
            transferDesc.innerText = `[${transferPoint.station_name}역]에서 [${fromLineName}] -> [${toLineName}] 환승 시 ${transferPoint.recommended_car}호차 ${transferPoint.recommended_door}번 문 탑승 추천`;
            
            transferMarkerCar.classList.remove('hidden');
            transferMarkerCar.innerText = `추천: ${transferPoint.recommended_car}호차 ${transferPoint.recommended_car}-${transferPoint.recommended_door}`;
            
            const carPositionPercent = 10 + (transferPoint.recommended_car - 1) * 8.5;
            transferMarkerCar.style.left = `${carPositionPercent}%`;
        } else {
            // General fallback
            // Look for a physical station present in both lines
            let commonStationName = null;
            let fromLId = null;
            let toLId = null;
            
            for (const fL of fromLines) {
                for (const tL of toLines) {
                    const fLine = lines.find(l => l.line_id === fL);
                    const tLine = lines.find(l => l.line_id === tL);
                    
                    const common = fLine.stations.find(fs => tLine.stations.some(ts => ts.station_name === fs.station_name));
                    if (common) {
                        commonStationName = common.station_name;
                        fromLId = fL;
                        toLId = tL;
                        break;
                    }
                }
                if (commonStationName) break;
            }
            
            if (commonStationName) {
                transferResult.classList.remove('hidden');
                routeStart.innerText = fromVal;
                routeTransferStation.innerText = `${commonStationName}역 환승`;
                routeEnd.innerText = toVal;
                
                transferCarNum.innerText = 4;
                transferDoorNum.innerText = 2;
                
                const fromLineName = lines.find(l => l.line_id === fromLId)?.line_name || '';
                const toLineName = lines.find(l => l.line_id === toLId)?.line_name || '';
                
                transferDesc.innerText = `[${commonStationName}역]에서 [${fromLineName}] -> [${toLineName}] 환승 시 중간 칸(4호차) 부근 탑승 추천`;
                
                transferMarkerCar.classList.remove('hidden');
                transferMarkerCar.innerText = "추천: 4호차 4-2";
                transferMarkerCar.style.left = "44%";
            } else {
                showToast("1회 환승 내로 이동 가능한 경로를 찾지 못했습니다.", "error");
                transferResult.classList.add('hidden');
            }
        }
    });

    // -------------------------------------------------------------
    // Exit Nearest Car calculations (client-side implementation)
    // -------------------------------------------------------------
    exitSelectStation.addEventListener('change', () => {
        const stationId = exitSelectStation.value;
        exitSelectLine.innerHTML = '<option value="">노선을 선택하세요</option>';
        exitSelectLine.disabled = true;
        exitSelectNo.disabled = true;
        exitResult.classList.add('hidden');
        
        if (stationId) {
            // Find which lines this station belongs to
            const lineOptions = [];
            lines.forEach(line => {
                const found = line.stations.find(s => s.station_id == stationId);
                if (found) {
                    lineOptions.push(line);
                }
            });
            
            lineOptions.forEach(line => {
                const opt = document.createElement('option');
                opt.value = line.line_id;
                opt.text = line.line_name;
                exitSelectLine.appendChild(opt);
            });
            
            exitSelectLine.disabled = false;
        }
    });
    
    exitSelectLine.addEventListener('change', () => {
        if (exitSelectLine.value) {
            exitSelectNo.disabled = false;
            triggerExitCalculation();
        } else {
            exitSelectNo.disabled = true;
        }
    });
    
    exitSelectNo.addEventListener('change', triggerExitCalculation);
    
    function triggerExitCalculation() {
        const stationId = exitSelectStation.value;
        const lineId = exitSelectLine.value;
        const exitNo = exitSelectNo.value;
        
        if (!stationId || !lineId || !exitNo) return;
        
        const exitInfo = exitsData.find(e => 
            e.station_id == stationId &&
            e.line_id == lineId &&
            e.exit_no === exitNo
        );
        
        exitResult.classList.remove('hidden');
        
        if (exitInfo) {
            exitCarNum.innerText = exitInfo.recommended_car;
            exitDoorNum.innerText = exitInfo.recommended_door;
            exitDesc.innerText = `${exitNo} 이용 시 ${exitInfo.recommended_car}호차 ${exitInfo.recommended_door}번 문 탑승 추천`;
        } else {
            // Mock hash calculation
            const val = getHashCode(`${stationId}-${lineId}-${exitNo}`);
            const recCar = (val % 8) + 1;
            const recDoor = (val % 4) + 1;
            exitCarNum.innerText = recCar;
            exitDoorNum.innerText = recDoor;
            exitDesc.innerText = `${exitNo} 이용 시 ${recCar}호차 ${recDoor}번 문 탑승 추천 (통계 기반)`;
        }
    }

    // -------------------------------------------------------------
    // Report Form & Options Selectors
    // -------------------------------------------------------------
    reportLine.addEventListener('change', () => {
        const lineId = reportLine.value;
        reportStation.innerHTML = '<option value="">역 선택</option>';
        reportStation.disabled = true;
        
        if (lineId) {
            const line = lines.find(l => l.line_id == lineId);
            if (line) {
                line.stations.forEach(station => {
                    const opt = document.createElement('option');
                    opt.value = station.station_id;
                    opt.text = station.station_name;
                    reportStation.appendChild(opt);
                });
                reportStation.disabled = false;
            }
            
            const maxCars = (lineId == 7) ? 8 : 10;
            reportCar.innerHTML = '<option value="">호차 선택</option>';
            for (let c = 1; c <= maxCars; c++) {
                const opt = document.createElement('option');
                opt.value = c;
                opt.text = `${c}호차`;
                reportCar.appendChild(opt);
            }
        }
    });
    
    // Auto-fill report train from search bar when entering Report Tab
    document.querySelector('[data-tab="tab-report"]').addEventListener('click', () => {
        if (selectedLineId) {
            reportLine.value = selectedLineId;
            reportLine.dispatchEvent(new Event('change'));
            
            if (selectedStationId) {
                setTimeout(() => {
                    reportStation.value = selectedStationId;
                }, 50);
            }
        }
        reportTrainNo.value = inputTrainNo.value;
    });
    
    formReport.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const lineId = reportLine.value;
        const stationId = reportStation.value;
        const trainNo = reportTrainNo.value.trim();
        const carNo = reportCar.value;
        const selectedTypeInput = document.querySelector('input[name="report_type"]:checked');
        const commentVal = reportComment.value.trim();
        
        if (!lineId || !stationId || !trainNo || !carNo || !selectedTypeInput) {
            showToast("제보 형식을 확인해 주세요.", "error");
            return;
        }
        
        const payload = {
            username: currentUser,
            line_id: parseInt(lineId),
            station_id: parseInt(stationId),
            train_no: trainNo,
            car_no: parseInt(carNo),
            report_type: selectedTypeInput.value,
            comment: commentVal,
            timestamp: new Date().toISOString()
        };
        
        const reports = getLocalReports();
        reports.push(payload);
        saveLocalReports(reports);
        
        showToast("실시간 제보가 성공적으로 등록되었습니다!", "success");
        formReport.reset();
        
        document.querySelectorAll('.report-type-btn input').forEach(inp => inp.checked = false);
        
        setTimeout(() => {
            const redirectTab = payload.report_type.startsWith('congestion') ? 'tab-congestion' : 'tab-cooling';
            const tabBtn = document.querySelector(`[data-tab="${redirectTab}"]`);
            if (tabBtn) tabBtn.click();
        }, 1000);
    });

    // -------------------------------------------------------------
    // Authentication Operations (using LocalStorage)
    // -------------------------------------------------------------
    btnAuthAction.addEventListener('click', () => {
        if (currentUser) {
            localStorage.removeItem('metro_mate_session');
            showToast("성공적으로 로그아웃 되었습니다.", "success");
            checkLoginStatus();
        } else {
            openAuthModal('login');
        }
    });
    
    btnBarrierLogin.addEventListener('click', () => {
        openAuthModal('login');
    });
    
    btnCloseAuth.addEventListener('click', closeAuthModal);
    modalAuth.addEventListener('click', (e) => {
        if (e.target === modalAuth) closeAuthModal();
    });
    
    tabLoginBtn.addEventListener('click', () => setAuthMode('login'));
    tabRegisterBtn.addEventListener('click', () => setAuthMode('register'));
    
    function openAuthModal(mode) {
        modalAuth.classList.remove('hidden');
        setAuthMode(mode);
    }
    
    function closeAuthModal() {
        modalAuth.classList.add('hidden');
        formAuth.reset();
    }
    
    function setAuthMode(mode) {
        authMode = mode;
        tabLoginBtn.classList.remove('active');
        tabRegisterBtn.classList.remove('active');
        
        if (mode === 'login') {
            tabLoginBtn.classList.add('active');
            authModalTitle.innerText = "로그인";
            btnAuthSubmit.innerText = "로그인";
        } else {
            tabRegisterBtn.classList.add('active');
            authModalTitle.innerText = "회원가입";
            btnAuthSubmit.innerText = "가입 완료";
        }
    }
    
    formAuth.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = authUsernameInput.value.trim();
        const password = authPasswordInput.value;
        
        if (!username || !password) {
            showToast("아이디와 비밀번호를 모두 입력하세요.", "error");
            return;
        }
        
        const users = getLocalUsers();
        
        if (authMode === 'login') {
            const match = users.find(u => u.username === username && u.password === password);
            if (match) {
                localStorage.setItem('metro_mate_session', username);
                showToast("로그인 성공!", "success");
                closeAuthModal();
                checkLoginStatus();
            } else {
                showToast("아이디 또는 비밀번호가 올바르지 않습니다.", "error");
            }
        } else {
            const exists = users.some(u => u.username === username);
            if (exists) {
                showToast("이미 존재하는 아이디입니다.", "error");
            } else {
                users.push({ username, password });
                saveLocalUsers(users);
                localStorage.setItem('metro_mate_session', username);
                showToast("회원가입이 완료되었습니다.", "success");
                closeAuthModal();
                checkLoginStatus();
            }
        }
    });

    // -------------------------------------------------------------
    // Toast Notification System
    // -------------------------------------------------------------
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let iconHtml = '<i class="fa-solid fa-circle-check"></i>';
        if (type === 'error') {
            iconHtml = '<i class="fa-solid fa-triangle-exclamation"></i>';
        }
        
        toast.innerHTML = `
            ${iconHtml}
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('hide');
            toast.addEventListener('animationend', () => {
                toast.remove();
            });
        }, 3500);
    }
});
