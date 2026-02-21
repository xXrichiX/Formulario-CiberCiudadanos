const { createApp } = Vue;

// Regex: al menos una mayúscula y un número (y min 8 caracteres se valida con minlength)
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[0-9]).{8,}$/;

function validatePassword(value) {
  if (!value || value.length < 8) return 'Mínimo 8 caracteres.';
  if (!PASSWORD_REGEX.test(value)) return 'Debe tener al menos una mayúscula y un número.';
  return '';
}

createApp({
  data() {
    return {
      form: {
        username: '',
        email: '',
        password: '',
        passwordConfirm: '',
        captchaAnswer: '',
        captchaId: null
      },
      errors: {},
      captchaQuestion: '',
      captchaId: null,
      message: '',
      messageType: ''
    };
  },
  computed: {
    formValid() {
      const { username, email, password, passwordConfirm, captchaAnswer } = this.form;
      if (!username || username.length < 8) return false;
      if (!email) return false;
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(email)) return false;
      if (!PASSWORD_REGEX.test(password) || password.length < 8) return false;
      if (password !== passwordConfirm) return false;
      if (captchaAnswer === '' || captchaAnswer === null) return false;
      const captchaNum = Number(captchaAnswer);
      if (!Number.isInteger(captchaNum)) return false;
      return true;
    }
  },
  mounted() {
    this.loadCaptcha();
  },
  methods: {
    loadCaptcha() {
      fetch('/api/captcha')
        .then(r => r.json())
        .then(data => {
          this.captchaQuestion = data.question;
          this.form.captchaId = data.id;
        })
        .catch(() => {
          this.captchaQuestion = 'Error al cargar la prueba. Recarga la página.';
        });
    },
    validateField(field) {
      const v = this.form;
      switch (field) {
        case 'username':
          if (!v.username) this.errors.username = 'Usuario requerido.';
          else if (v.username.length < 8) this.errors.username = 'Mínimo 8 caracteres.';
          else this.errors.username = '';
          break;
        case 'email':
          if (!v.email) this.errors.email = 'Email requerido.';
          else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) this.errors.email = 'Email no válido.';
          else this.errors.email = '';
          break;
        case 'password':
          this.errors.password = validatePassword(v.password);
          if (v.passwordConfirm) this.validateField('passwordConfirm');
          break;
        case 'passwordConfirm':
          if (!v.passwordConfirm) this.errors.passwordConfirm = 'Confirma la contraseña.';
          else if (v.password !== v.passwordConfirm) this.errors.passwordConfirm = 'No coincide con la contraseña.';
          else this.errors.passwordConfirm = '';
          break;
        case 'captcha':
          if (v.captchaAnswer === '' || v.captchaAnswer === null) this.errors.captcha = 'Responde la pregunta.';
          else this.errors.captcha = '';
          break;
      }
    },
    onSubmit() {
      this.errors = {};
      this.validateField('username');
      this.validateField('email');
      this.validateField('password');
      this.validateField('passwordConfirm');
      this.validateField('captcha');
      if (Object.values(this.errors).some(Boolean)) {
        this.message = 'Revisa los campos marcados.';
        this.messageType = 'error-msg';
        return;
      }
      this.message = '';
      fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: this.form.username,
          email: this.form.email,
          password: this.form.password,
          passwordConfirm: this.form.passwordConfirm,
          captchaId: this.form.captchaId,
          captchaAnswer: Number(this.form.captchaAnswer)
        })
      })
        .then(r => r.json())
        .then(data => {
          if (data.ok) {
            this.message = data.message || '¡Registro correcto!';
            this.messageType = 'success';
            this.form = { username: '', email: '', password: '', passwordConfirm: '', captchaAnswer: '', captchaId: null };
            this.loadCaptcha();
          } else {
            this.message = data.message || 'Error en el registro.';
            this.messageType = 'error-msg';
            if (data.captchaInvalid) this.loadCaptcha();
          }
        })
        .catch(() => {
          this.message = 'Error de conexión.';
          this.messageType = 'error-msg';
        });
    }
  }
}).mount('#app');
