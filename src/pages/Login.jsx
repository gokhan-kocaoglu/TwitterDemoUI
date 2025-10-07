import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { authService } from "../api/services/auth";
import Tilt from "../components/Tilt";
import { useNavigate, Link } from "react-router-dom";
import { notifySuccessAndWait, notifyError } from "../utils/toast";

// Tasarım CSS'leri (HTML şablonundaki util.css, main.css)
import "../assets/css/util.css";
import "../assets/css/main.css";

export default function Login() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  // Eğer zaten token varsa, login sayfasına gelince anasayfaya at
  useEffect(() => {
    const session = authService.getSession();
    if (session?.token) {
      navigate("/"); // kullanıcı zaten oturumda
    }
  }, [navigate]);

  const onSubmit = async (values) => {
    try {
      await authService.login(
        { login: values.email, password: values.password },
        { remember: values.rememberMe }
      );
      await notifySuccessAndWait("Giriş başarılı. Hoş geldiniz!", 3000);
      navigate("/");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Giriş başarısız. Lütfen bilgilerinizi kontrol edin.";
      setServerError(msg);
      notifyError(msg);
    }
  };

  return (
    <div className="limiter">
      <div className="container-login100">
        <div className="wrap-login100">
          <Tilt
            className="login100-pic"
            options={{ scale: 1.1, glare: true, "max-glare": 0.2 }}
          >
            <img src="/images/img-01.png" alt="Login Visual" />
          </Tilt>

          <form
            className="login100-form validate-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <span className="login100-form-title">Member Login</span>

            {/* Email */}
            <div
              className={`wrap-input100 ${
                errors.email ? "alert-validate" : ""
              }`}
            >
              <input
                className="input100"
                type="text"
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

            {/* Password */}
            <div
              className={`wrap-input100 ${
                errors.password ? "alert-validate" : ""
              }`}
            >
              <input
                className="input100"
                type="password"
                placeholder="Password"
                {...register("password", {
                  required: "Şifre zorunludur.",
                  minLength: {
                    value: 6,
                    message: "Şifre en az 6 karakter olmalı.",
                  },
                })}
                aria-invalid={!!errors.password}
              />
              <span className="focus-input100"></span>
              <span className="symbol-input100">
                <i className="fa fa-lock" aria-hidden="true"></i>
              </span>
            </div>
            {errors.password && (
              <p className="input-error">{errors.password.message}</p>
            )}

            {/* Server Error */}
            {serverError && <p className="input-error">{serverError}</p>}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginTop: 8,
                marginBottom: 8,
              }}
            >
              <input
                id="rememberMe"
                type="checkbox"
                {...register("rememberMe")}
              />
              <label htmlFor="rememberMe" style={{ cursor: "pointer" }}>
                Beni hatırla
              </label>
            </div>

            <div className="container-login100-form-btn">
              <button className="login100-form-btn" disabled={isSubmitting}>
                {isSubmitting ? "Giriş yapılıyor..." : "Login"}
              </button>
            </div>

            <div className="text-center p-t-136">
              <Link className="txt2" to="/register">
                Create your Account
                <i
                  className="fa fa-long-arrow-right m-l-5"
                  aria-hidden="true"
                ></i>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
