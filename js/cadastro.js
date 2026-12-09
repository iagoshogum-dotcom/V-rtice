
const formCad = document.getElementById('form')
const avisoCad = document.getElementById('aviso-senha')
const campoUsuario = document.getElementById('usuario')
const campoEmail = document.getElementById('email')
const campoSenha = document.getElementById('senha')
const confirmarSenha = document.getElementById('confirmar-senha')

const keyBanco = 'bancoUsuarios'
const BD_USUARIOS = JSON.parse(localStorage.getItem(keyBanco)) || []

function mostrarAviso(texto, tipo = 'error'){
    avisoCad.textContent = texto
    avisoCad.className = `alert show alert-${tipo}`
}

formCad.addEventListener('submit', (e) => {
    e.preventDefault()
    avisoCad.className = 'alert'

    const nomeUsuario   = campoUsuario.value.trim().toLowerCase()
    const emailDigitado = campoEmail.value.trim().toLowerCase()
    const senhaDigitada = campoSenha.value

    if (!nomeUsuario || !emailDigitado || !senhaDigitada) {
        mostrarAviso('Preencha todos os campos!')
        return
    }

    if (senhaDigitada !== confirmarSenha.value) {
        mostrarAviso('As senhas não coincidem!')
        return
    }

    const usuarioExiste = BD_USUARIOS.some((u) => u.usuario === nomeUsuario)
    const emailExiste   = BD_USUARIOS.some((u) => u.email === emailDigitado)

    if (usuarioExiste) {
        mostrarAviso('Usuário já cadastrado!')
        return
    }
    if (emailExiste) {
        mostrarAviso('E-mail já cadastrado!')
        return
    }

    BD_USUARIOS.push({
        usuario: nomeUsuario,
        email: emailDigitado,
        senha: senhaDigitada
    })
    localStorage.setItem(keyBanco, JSON.stringify(BD_USUARIOS))

    localStorage.setItem('usuarioLogado', nomeUsuario)

    formCad.reset()
    mostrarAviso('Cadastro realizado com sucesso!', 'success')

    if (typeof ficarFeliz === 'function') {
        ficarFeliz()
    }

    setTimeout(() => {
        if (typeof irPara === 'function') {
            irPara('principal.html')
        } else {
            window.location.href = 'principal.html'
        }
    }, 3000)
})