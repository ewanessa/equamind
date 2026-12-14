// Controle de Alternância do Tema (Acessibilidade)
const btnTheme = document.getElementById('btn-theme');
btnTheme.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
});

// Mecanismo de Simulação de Áudio Regulador (Ruído Branco Sintetizado)
const btnSound = document.getElementById('btn-sound');
let audioContext = null;
let noiseNode = null;
let isPlaying = false;

btnSound.addEventListener('click', () => {
    if (!isPlaying) {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        // Geração de ruído marrom/branco via Web Audio API para não depender de arquivos externos
        const bufferSize = 2 * audioContext.sampleRate;
        const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        let lastOut = 0.0;// EquaMind — controle de acessibilidade e fluxo da avaliação
// Compatível com a estrutura atual de index.html.

document.addEventListener("DOMContentLoaded", () => {
    const btnTheme = document.getElementById("btn-theme");
    const btnSound = document.getElementById("btn-sound");
    const btnPause = document.getElementById("btn-pause");
    const btnResume = document.getElementById("btn-resume");
    const modal = document.getElementById("pause-modal");

    const questionText = document.getElementById("question-text");
    const options = Array.from(document.querySelectorAll(".option-card"));
    const progressText = document.getElementById("progress-text");
    const progressFill = document.getElementById("progress-fill");
    const btnNext = document.getElementById("btn-next");

    // Estado da avaliação
    let currentStep = 1;
    let selectedOption = null;
    let isPaused = false;
    let isAudioPlaying = false;

    // Estado do áudio
    let audioContext = null;
    let noiseSource = null;
    let gainNode = null;

    // Alternância de tema
    btnTheme?.addEventListener("click", () => {
        const isDark = document.body.classList.toggle("dark-theme");
        btnTheme.setAttribute("aria-pressed", String(isDark));
    });

    // Cria o áudio somente após uma ação explícita da pessoa usuária.
    function startRegulatingSound() {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) {
            alert("Seu navegador não oferece suporte à reprodução de áudio.");
            return;
        }

        if (!audioContext) {
            audioContext = new AudioContextClass();
        }

        const bufferLength = audioContext.sampleRate * 2;
        const noiseBuffer = audioContext.createBuffer(
            1,
            bufferLength,
            audioContext.sampleRate
        );
        const channel = noiseBuffer.getChannelData(0);

        // Ruído marrom em volume reduzido.
        let lastOut = 0;
        for (let i = 0; i < bufferLength; i++) {
            const white = Math.random() * 2 - 1;
            lastOut = (lastOut + 0.02 * white) / 1.02;
            channel[i] = lastOut * 3.5;
        }

        noiseSource = audioContext.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        gainNode = audioContext.createGain();
        gainNode.gain.value = 0.08;

        noiseSource.connect(gainNode);
        gainNode.connect(audioContext.destination);
        noiseSource.start();
        isAudioPlaying = true;

        btnSound.textContent = "🔊 Som Regulador: Ligado";
        btnSound.setAttribute("aria-pressed", "true");
    }

    function stopRegulatingSound() {
        if (noiseSource) {
            try {
                noiseSource.stop();
            } catch (error) {
                // O nó pode já ter sido interrompido.
            }
            noiseSource.disconnect();
            noiseSource = null;
        }

        if (gainNode) {
            gainNode.disconnect();
            gainNode = null;
        }

        isAudioPlaying = false;
        if (btnSound) {
            btnSound.textContent = "🔊 Som Regulador: Desligado";
            btnSound.setAttribute("aria-pressed", "false");
        }
    }

    btnSound?.addEventListener("click", async () => {
        if (isAudioPlaying) {
            stopRegulatingSound();
            return;
        }

        try {
            startRegulatingSound();
            if (audioContext?.state === "suspended") {
                await audioContext.resume();
            }
        } catch (error) {
            console.error("Não foi possível iniciar o áudio:", error);
            stopRegulatingSound();
            alert("Não foi possível iniciar o som neste navegador.");
        }
    });

    // Pausa e retomada da avaliação.
    function pauseAssessment() {
        if (!modal) return;
        isPaused = true;
        modal.style.display = "flex";
        modal.setAttribute("aria-hidden", "false");
        btnPause?.setAttribute("aria-pressed", "true");
        btnResume?.focus();
    }

    function resumeAssessment() {
        if (!modal) return;
        isPaused = false;
        modal.style.display = "none";
        modal.setAttribute("aria-hidden", "true");
        btnPause?.setAttribute("aria-pressed", "false");
        btnPause?.focus();
    }

    btnPause?.addEventListener("click", pauseAssessment);
    btnResume?.addEventListener("click", resumeAssessment);

    // Seleção de alternativa.
    function selectOption(element) {
        if (isPaused || !element) return;

        options.forEach((option) => {
            const isSelected = option === element;
            option.classList.toggle("selected", isSelected);
            option.setAttribute("aria-pressed", String(isSelected));
        });

        selectedOption = options.indexOf(element);
    }

    options.forEach((option) => {
        option.setAttribute("aria-pressed", "false");
        option.addEventListener("click", () => selectOption(option));
    });

    // Atualiza a questão e solicita nova renderização ao MathJax.
    async function renderMath() {
        if (window.MathJax?.typesetPromise) {
            try {
                await window.MathJax.typesetPromise([questionText, ...options]);
            } catch (error) {
                console.error("Erro ao renderizar as fórmulas:", error);
            }
        }
    }

    function clearSelection() {
        selectedOption = null;
        options.forEach((option) => {
            option.classList.remove("selected");
            option.setAttribute("aria-pressed", "false");
        });
    }

    function nextQuestion() {
        if (isPaused) return;

        if (selectedOption === null) {
            alert("Selecione uma alternativa antes de avançar.");
            return;
        }

        if (currentStep === 1) {
            questionText.textContent =
                "Traduza para a linguagem simbólica: " +
                "'Se Estefany estuda computação, então ela desenvolve sistemas inclusivos.'";

            options[0].textContent = "A) \\(p \\lor q\\)";
            options[1].textContent = "B) \\(p \\rightarrow q\\)";
            options[2].textContent = "C) \\(\\neg p \\land q\\)";

            currentStep = 2;
            progressText.textContent = "Questão 2 de 2";
            progressFill.style.width = "100%";
            btnNext.textContent = "Finalizar Avaliação ➔";
            clearSelection();
            renderMath();
            questionText.focus?.();
            return;
        }

        // Encerramento da demonstração.
        btnNext.disabled = true;
        btnNext.textContent = "Avaliação finalizada";
        options.forEach((option) => {
            option.disabled = true;
        });
        alert("Avaliação concluída.");
    }

    btnNext?.addEventListener("click", nextQuestion);

    // Evita que o áudio continue tocando se a página for encerrada.
    window.addEventListener("pagehide", stopRegulatingSound);
});

        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            // Filtro para aproximar ao ruído marrom (mais suave e regulador para o TEA)
            output[i] = (lastOut + (0.02 * white)) / 1.02;
            lastOut = output[i];
            output[i] *= 3.5; 
        }
        
        noiseNode = audioContext.createBufferSource();
        noiseNode.buffer = noiseBuffer;
        noiseNode.loop = true;
        noiseNode.connect(audioContext.destination);
        noiseNode.start();
        
        btnSound.textContent = "🔊 Som Regulador: Ligado";
        btnSound.style.backgroundColor = "#2ecc71";
        btnSound.style.color = "white";
        isPlaying = true;
    } else {
        if (noiseNode) {
            noiseNode.stop();
            noiseNode.disconnect();
        }
        btnSound.textContent = "🔊 Som Regulador: Desligado";
        btnSound.style.backgroundColor = "";
        btnSound.style.color = "";
        isPlaying = false;
    }
});

// Lógica das Funções do Modal de Emergência e Proteção contra Crises
const modal = document.getElementById('pause-modal');
const btnPause = document.getElementById('btn-pause');
const btnResume = document.getElementById('btn-resume');

btnPause.addEventListener('click', () => {
    modal.style.display = 'flex';
});

btnResume.addEventListener('click', () => {
    modal.style.display = 'none';
});

// Seleção de Alternativas de Forma Visual Separada
function selectOption(element) {
    const options = document.querySelectorAll('.option-card');
    options.forEach(opt => opt.classList.remove('selected'));
    element.classList.add('selected');
}

// Fluxo de Transição Dinâmica de Questões (Simulação de Progresso Modular)
// Fluxo de Transição Dinâmica de Questões (Simulação de Progresso Modular)
let currentStep = 1;

let currentStep = 1;

function nextQuestion() {
    const questionText = document.getElementById('question-text');
    const options = document.querySelectorAll('.option-card');
    const progressText = document.getElementById('progress-text');
    const progressFill = document.getElementById('progress-fill');
    const btnNext = document.getElementById('btn-next');

    if (currentStep === 1) {
        questionText.textContent =
            "Traduza para a linguagem simbólica: " +
            "'Se Estefany estuda computação, então ela desenvolve sistemas inclusivos.'";

        options[0].textContent = "A) \\(p \\lor q\\)";
        options[1].textContent = "B) \\(p \\rightarrow q\\)";
        options[2].textContent = "C) \\(\\neg p \\land q\\)";

        options.forEach(option => {
            option.classList.remove('selected');
        });

        progressText.textContent = "Questão 2 de 2";
        progressFill.style.width = "100%";
        btnNext.textContent = "Finalizar Avaliação ➔";

        currentStep = 2;

        if (typeof MathJax !== 'undefined') {
            MathJax.typesetPromise([questionText, ...options])
                .catch(error => console.error(
                    "Erro ao renderizar as fórmulas:", error
                ));
        }
    } else {
        alert("Avaliação concluída.");
    }
}
