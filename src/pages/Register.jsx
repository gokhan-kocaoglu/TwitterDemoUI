import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../api/services/auth";
import Tilt from "../components/Tilt";
import { useMemo } from "react";
import { notifySuccessAndWait, notifyError } from "../utils/toast";

// Mevcut şablon CSS'in
import "../assets/css/util.css";
import "../assets/css/main.css";

export default function Register() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [passwordFocused, setPasswordFocused] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      userName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const password = watch("password");

  // Kurallar
  const hasLength = password.length >= 8 && password.length <= 25;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  // --- ŞİFRE GÜÇ SKORU --- //
  const pwdScore = useMemo(() => {
    let s = 0;
    if (hasLength) s += 1;
    if (hasLower) s += 1;
    if (hasUpper) s += 1;
    if (hasNumber) s += 1;
    if (hasSpecial) s += 1;

    // Ek küçük bonus: 12+ karakterse +1 (max 6'ya kadar)
    if (password.length >= 12) s += 1;
    if (s > 6) s = 6;

    return s; // 0..6
  }, [password, hasLength, hasLower, hasUpper, hasNumber, hasSpecial]);

  const {
    label: pwdLabel,
    colorClass: pwdColorClass,
    widthPct,
  } = useMemo(() => {
    // 0-1: Çok zayıf, 2: Zayıf, 3: Orta, 4-5: İyi, 6: Çok iyi
    if (!password) return { label: "", colorClass: "", widthPct: 0 };

    let label = "Çok zayıf";
    if (pwdScore <= 1) label = "Çok zayıf";
    else if (pwdScore === 2) label = "Zayıf";
    else if (pwdScore === 3) label = "Orta";
    else if (pwdScore === 4 || pwdScore === 5) label = "İyi";
    else if (pwdScore >= 6) label = "Çok iyi";

    // Genişlik %’i (bar uzunluğu)
    const widthPct = Math.round((pwdScore / 6) * 100);

    // Renk sınıfı (CSS’te tanımlayacağız)
    const colorClass =
      pwdScore <= 1
        ? "pwbar-danger"
        : pwdScore === 2
        ? "pwbar-weak"
        : pwdScore === 3
        ? "pwbar-medium"
        : pwdScore <= 5
        ? "pwbar-good"
        : "pwbar-strong";

    return { label, colorClass, widthPct };
  }, [pwdScore, password]);

  const passOk = pwdScore >= 3;

  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await authService.register({
        userName: values.userName,
        email: values.email,
        password: values.password,
      });

      await notifySuccessAndWait(
        "Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz…",
        3000
      );
      navigate("/login");
    } catch (err) {
      const msg =
        err?.message || "Kayıt başarısız. Lütfen bilgilerinizi kontrol edin.";
      setServerError(msg);
      notifyError(msg);
    }
  };

  return (
    <div className="limiter">
      <div className="container-login100">
        <div className="wrap-login100">
          {/* Sol görsel */}
          <Tilt
            className="login100-pic"
            options={{ scale: 1.1, glare: true, "max-glare": 0.2 }}
          >
            <img src="/images/img-01.png" alt="Register Visual" />
          </Tilt>

          {/* Form */}
          <form
            className="login100-form validate-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <span className="login100-form-title">Create Account</span>

            {/* Kullanıcı Adı */}
            <div
              className={`wrap-input100 ${
                errors.userName ? "alert-validate" : ""
              }`}
            >
              <input
                className="input100"
                type="text"
                placeholder="Kullanıcı Adı"
                {...register("userName", {
                  required: "Kullanıcı adı zorunludur.",
                  minLength: { value: 3, message: "En az 3 karakter." },
                  maxLength: { value: 30, message: "En fazla 30 karakter." },
                })}
                aria-invalid={!!errors.userName}
              />
              <span className="focus-input100"></span>
              <span className="symbol-input100">
                <i className="fa fa-user" aria-hidden="true"></i>
              </span>
            </div>
            {errors.userName && (
              <p className="input-error">{errors.userName.message}</p>
            )}

            {/* Email */}
            <div
              className={`wrap-input100 ${
                errors.email ? "alert-validate" : ""
              }`}
            >
              <input
                className="input100"
                type="email"
                placeholder="Email"
                {...register("email", {
                  required: "Email zorunludur.",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Geçerli bir email giriniz. (ex@abc.xyz)",
                  },
                })}
                aria-invalid={!!errors.email}
              />
              <span className="focus-input100"></span>
              <span className="symbol-input100">
                <i className="fa fa-envelope" aria-hidden="true"></i>
              </span>
            </div>
            {errors.email && (
              <p className="input-error">{errors.email.message}</p>
            )}

            {/* Şifre */}
            <div
              className={`wrap-input100 ${
                errors.password ? "alert-validate" : ""
              }`}
            >
              <input
                className="input100 input-with-icons" // <== sağ padding'i artıracağız
                type={showPwd ? "text" : "password"}
                placeholder="Şifre"
                {...register("password", {
                  required: "Şifre zorunludur.",
                  validate: {
                    len: (v) =>
                      (v.length >= 8 && v.length <= 25) ||
                      "Şifre 8-25 karakter olmalı.",
                    lower: (v) =>
                      /[a-z]/.test(v) || "En az bir küçük harf içermeli.",
                    upper: (v) =>
                      /[A-Z]/.test(v) || "En az bir büyük harf içermeli.",
                    num: (v) => /\d/.test(v) || "En az bir rakam içermeli.",
                    spc: (v) =>
                      /[^A-Za-z0-9]/.test(v) ||
                      "En az bir özel karakter içermeli.",
                  },
                })}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
                aria-invalid={!!errors.password}
                aria-describedby="pwd-rules"
              />
              {/* Kilit ikonu (mevcut yapı) */}
              <span className="symbol-input100">
                <i className="fa fa-lock" aria-hidden="true"></i>
              </span>

              {/* Göz ikonu (sağ uç) */}
              <span
                className="toggle-eye"
                role="button"
                aria-label={showPwd ? "Şifreyi gizle" : "Şifreyi göster"}
                tabIndex={0}
                onClick={() => setShowPwd((v) => !v)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setShowPwd((v) => !v);
                  }
                }}
                title={showPwd ? "Gizle" : "Göster"}
              >
                <i
                  className={`fa ${showPwd ? "fa-eye-slash" : "fa-eye"}`}
                  aria-hidden="true"
                ></i>
              </span>

              <span className="focus-input100"></span>
            </div>
            {errors.password && (
              <p className="input-error">{errors.password.message}</p>
            )}

            {/* Şifre Kuralları: focus olunca veya bir şey yazınca görünür */}
            {(passwordFocused || password.length > 0) && (
              <div>
                <ul className="password-rules">
                  <li className={hasLength ? "valid" : "invalid"}>
                    <i
                      className={`fa ${hasLength ? "fa-check" : "fa-times"}`}
                      aria-hidden="true"
                    ></i>
                    En Az 8 – En Fazla 25 karakter
                  </li>
                  <li className={hasLower ? "valid" : "invalid"}>
                    <i
                      className={`fa ${hasLower ? "fa-check" : "fa-times"}`}
                    ></i>
                    En az bir küçük harf (a–z)
                  </li>
                  <li className={hasUpper ? "valid" : "invalid"}>
                    <i
                      className={`fa ${hasUpper ? "fa-check" : "fa-times"}`}
                    ></i>
                    En az bir büyük harf (A–Z)
                  </li>
                  <li className={hasNumber ? "valid" : "invalid"}>
                    <i
                      className={`fa ${hasNumber ? "fa-check" : "fa-times"}`}
                    ></i>
                    En az bir rakam (0–9)
                  </li>
                  <li className={hasSpecial ? "valid" : "invalid"}>
                    <i
                      className={`fa ${hasSpecial ? "fa-check" : "fa-times"}`}
                    ></i>
                    En az bir özel karakter (!, %, #, …)
                  </li>
                </ul>
                <div className="pwbar-wrap" aria-live="polite">
                  <div className={`pwbar ${pwdColorClass}`}>
                    <div
                      className="pwbar-inner"
                      style={{ width: `${widthPct}%` }}
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={6}
                      aria-valuenow={pwdScore}
                      aria-label="Şifre Gücü"
                    />
                  </div>
                  <div className="pwbar-label">{pwdLabel}</div>
                </div>
              </div>
            )}

            {/* Şifreyi Onayla */}
            <div
              className={`wrap-input100 ${
                errors.confirmPassword ? "alert-validate" : ""
              }`}
            >
              <input
                className="input100 input-with-icons"
                type={showConfirmPwd ? "text" : "password"}
                placeholder="Şifreyi Onayla"
                {...register("confirmPassword", {
                  required: "Şifre onayı zorunludur.",
                  validate: (v) => v === password || "Şifreler eşleşmiyor.",
                })}
                aria-invalid={!!errors.confirmPassword}
              />
              {/* Kilit ikonu */}
              <span className="symbol-input100">
                <i className="fa fa-lock" aria-hidden="true"></i>
              </span>

              {/* Göz ikonu */}
              <span
                className="toggle-eye"
                role="button"
                aria-label={showConfirmPwd ? "Şifreyi gizle" : "Şifreyi göster"}
                tabIndex={0}
                onClick={() => setShowConfirmPwd((v) => !v)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setShowConfirmPwd((v) => !v);
                  }
                }}
                title={showConfirmPwd ? "Gizle" : "Göster"}
              >
                <i
                  className={`fa ${showConfirmPwd ? "fa-eye-slash" : "fa-eye"}`}
                  aria-hidden="true"
                ></i>
              </span>

              <span className="focus-input100"></span>
            </div>
            {errors.confirmPassword && (
              <p className="input-error">{errors.confirmPassword.message}</p>
            )}

            {/* Server error */}
            {serverError && <p className="input-error">{serverError}</p>}

            {/* Submit */}
            <div className="container-login100-form-btn">
              <button
                className="login100-form-btn"
                disabled={isSubmitting || !passOk}
              >
                {isSubmitting ? "Gönderiliyor..." : "Kayıt Ol"}
              </button>
            </div>

            {/* Alt linkler */}
            <div className="text-center p-t-12">
              <span className="txt1">Hesabın var mı?</span>{" "}
              <Link className="txt2" to="/login">
                Giriş yap
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
