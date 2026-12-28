import { useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRightIcon, LockIcon, MailIcon } from "lucide-react";
import useLogin from "../hooks/useLogin";
import { getErrorMessage } from "../lib/errors";
import { inputClass } from "../lib/ui";
import { EASE } from "../lib/motion";
import AuthShell from "../components/AuthShell";
import Field from "../components/Field";

const LoginPage = () => {
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [shy, setShy] = useState(false);
  const { isPending, error, loginMutation } = useLogin();

  const handleLogin = (e) => {
    e.preventDefault();
    loginMutation(loginData);
  };

  return (
    <AuthShell shy={shy} title="Connect with people around the world" subtitle="Practice conversations, make friends, and improve your language skills together">
      <motion.form
        onSubmit={handleLogin}
        className="mx-auto w-full max-w-md space-y-6"
        initial="hidden" animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } } }}
      >
        <motion.div variants={item}>
          <h1 className="font-display text-5xl font-black leading-none sm:text-6xl">Welcome Back</h1>
          <p className="mt-3 opacity-70">Sign in to your account to continue your language journey</p>
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.div role="alert" className="alert alert-error rounded-2xl" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: [0, -8, 8, -4, 4, 0] }} exit={{ opacity: 0 }}>
              <span>{getErrorMessage(error)}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div variants={item}>
          <Field label="Email" icon={MailIcon}>
            <input type="email" placeholder="hello@example.com" className={inputClass} value={loginData.email}
              onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} required />
          </Field>
        </motion.div>
        <motion.div variants={item}>
          <Field label="Password" icon={LockIcon}>
            <input type="password" placeholder="••••••••" className={inputClass} value={loginData.password}
              onFocus={() => setShy(true)} onBlur={() => setShy(false)}
              onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} required />
          </Field>
        </motion.div>

        <motion.div variants={item}>
          <motion.button whileTap={{ scale: 0.97 }} type="submit" className="btn btn-primary btn-lg group w-full" disabled={isPending}>
            {isPending ? (
              <><span className="loading loading-spinner loading-xs"></span>Signing in...</>
            ) : (
              <>Sign In<ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></>
            )}
          </motion.button>
        </motion.div>

        <motion.p variants={item} className="text-center text-sm opacity-80">
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="font-semibold text-primary hover:underline">Create one</Link>
        </motion.p>
      </motion.form>
    </AuthShell>
  );
};

const item = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } };

export default LoginPage;
