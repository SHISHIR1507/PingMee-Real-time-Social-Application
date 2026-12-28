import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRightIcon, LockIcon, MailIcon, UserIcon } from "lucide-react";
import { inputClass } from "../lib/ui";
import { EASE } from "../lib/motion";
import AuthShell from "../components/AuthShell";
import Field from "../components/Field";
import { Link, useNavigate } from "react-router";
import { signup } from "../lib/api";
import { getErrorMessage } from "../lib/errors";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const SignUpPage = () => {
  const [signupData, setSignupData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const [shy, setShy] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const {
    mutate: signupMutation,
    isPending,
    error,
  } = useMutation({
    mutationFn: signup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      // Navigate to home page after successful signup
      navigate("/");
    },
  });

  const handleSignup = (e) => {
    e.preventDefault();
    signupMutation(signupData);
  };

  return (
    <AuthShell shy={shy} title="Your first hello is one click away" subtitle="Join learners in dozens of languages and find someone who speaks what you are learning">
      <motion.form
        onSubmit={handleSignup}
        className="mx-auto w-full max-w-md space-y-5"
        initial="hidden" animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.2 } } }}
      >
        <motion.div variants={item}>
          <h1 className="font-display text-5xl font-black leading-none sm:text-6xl">Create an Account</h1>
          <p className="mt-3 opacity-70">Join Ping Mee and start your language learning adventure!</p>
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.div role="alert" className="alert alert-error rounded-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1, x: [0, -8, 8, -4, 4, 0] }} exit={{ opacity: 0 }}>
              <span>{getErrorMessage(error)}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div variants={item}>
          <Field label="Full Name" icon={UserIcon}>
            <input type="text" placeholder="John Doe" className={inputClass} value={signupData.fullName}
              onChange={(e) => setSignupData({ ...signupData, fullName: e.target.value })} required />
          </Field>
        </motion.div>
        <motion.div variants={item}>
          <Field label="Email" icon={MailIcon}>
            <input type="email" placeholder="poison@example.com" className={inputClass} value={signupData.email}
              onChange={(e) => setSignupData({ ...signupData, email: e.target.value })} required />
          </Field>
        </motion.div>
        <motion.div variants={item}>
          <Field label="Password" icon={LockIcon} hint="Password must be at least 10 characters long">
            <input type="password" placeholder="********" className={inputClass} value={signupData.password}
              onFocus={() => setShy(true)} onBlur={() => setShy(false)}
              onChange={(e) => setSignupData({ ...signupData, password: e.target.value })} required />
          </Field>
          <PasswordMeter length={signupData.password.length} />
        </motion.div>

        <motion.label variants={item} className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" className="checkbox checkbox-primary checkbox-sm mt-0.5" required />
          <span className="opacity-80">
            I agree to the <span className="text-primary hover:underline">terms of service</span> and{" "}
            <span className="text-primary hover:underline">privacy policy</span>
          </span>
        </motion.label>

        <motion.div variants={item}>
          <motion.button whileTap={{ scale: 0.97 }} className="btn btn-primary btn-lg group w-full" type="submit" disabled={isPending}>
            {isPending ? (
              <><span className="loading loading-spinner loading-xs"></span>Loading...</>
            ) : (
              <>Create Account<ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></>
            )}
          </motion.button>
        </motion.div>

        <motion.p variants={item} className="text-center text-sm opacity-80">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
        </motion.p>
      </motion.form>
    </AuthShell>
  );
};

// Four bars that fill as the password approaches the 10-character minimum.
const PasswordMeter = ({ length }) => (
  <div className="mt-2 flex gap-1.5" aria-hidden="true">
    {[0, 1, 2, 3].map((i) => (
      <motion.span
        key={i}
        className="h-1.5 flex-1 rounded-full bg-base-300"
        animate={{ backgroundColor: length >= (i + 1) * 2.5 ? (length >= 10 ? "oklch(var(--p))" : "oklch(var(--a))") : "oklch(var(--b3))" }}
      />
    ))}
  </div>
);

const item = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } };

export default SignUpPage;
