import { useState } from "react";
import useAuthUser from "../hooks/useAuthUser";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { completeOnboarding } from "../lib/api";
import { getErrorMessage } from "../lib/errors";
import { motion } from "motion/react";
import { LoaderIcon, MapPinIcon, ShuffleIcon, CameraIcon, UserIcon, SparklesIcon } from "lucide-react";
import { LANGUAGES } from "../constants";
import Avatar from "../components/Avatar";
import Field from "../components/Field";
import LangBridge from "../components/LangBridge";
import Ghost from "../components/fx/Ghost";
import Fireflies from "../components/fx/Fireflies";
import { inputClass } from "../lib/ui";
import { EASE } from "../lib/motion";

const OnboardingPage = () => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();

  const [formState, setFormState] = useState({
    fullName: authUser?.fullName || "",
    bio: authUser?.bio || "",
    nativeLanguage: authUser?.nativeLanguage || "",
    learningLanguage: authUser?.learningLanguage || "",
    location: authUser?.location || "",
    profilePic: authUser?.profilePic || "",
  });

  const { mutate: onboardingMutation, isPending } = useMutation({
    mutationFn: completeOnboarding,
    onSuccess: () => {
      toast.success("Profile onboarded successfully");
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    onboardingMutation(formState);
  };

  const handleRandomAvatar = () => {
    const idx = Math.floor(Math.random() * 100) + 1; // 1-100 included
    const randomAvatar = `https://avatar.iran.liara.run/public/${idx}.png`;

    setFormState({ ...formState, profilePic: randomAvatar });
    toast.success("Random profile picture generated!");
  };

  const filled = ["fullName", "bio", "nativeLanguage", "learningLanguage", "location", "profilePic"].filter((k) => formState[k]).length;
  const progress = Math.round((filled / 6) * 100);
  const set = (key) => (e) => setFormState({ ...formState, [key]: e.target.value });
  const selectClass = "select w-full rounded-2xl border-base-content/10 bg-base-200 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/20";

  return (
    <div className="grain relative min-h-screen overflow-hidden bg-base-100 px-4 py-10 sm:px-6">
      <div className="aurora" aria-hidden="true" />
      <Fireflies className="opacity-50" />
      <div className="relative z-10 mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.25fr_1fr]">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary"><SparklesIcon className="size-4" aria-hidden="true" />Almost there</p>
          <h1 className="font-display text-5xl font-black leading-[0.95] sm:text-7xl">Complete Your Profile</h1>
          <p className="mt-4 max-w-lg text-lg opacity-70">Tell people who you are and what you&apos;re learning. Pingy uses this to find your perfect partners.</p>

          <div className="mt-8 flex items-center gap-4" aria-label={`Profile ${progress}% complete`}>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-base-300">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-secondary to-primary" animate={{ width: `${progress}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
            </div>
            <span className="w-12 text-right font-display text-xl font-black">{progress}%</span>
          </div>

          <form onSubmit={handleSubmit} className="ring-soft mt-8 space-y-6 rounded-[2rem] bg-base-200/70 p-6 backdrop-blur-xl sm:p-8">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <motion.div key={formState.profilePic} initial={{ rotate: -12, scale: 0.8 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}
                className="size-28 shrink-0 overflow-hidden rounded-[2rem] bg-base-300 ring-4 ring-primary/30">
                {formState.profilePic ? (
                  <Avatar src={formState.profilePic} alt="Profile Preview" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center"><CameraIcon className="size-10 opacity-40" /></div>
                )}
              </motion.div>
              <div className="text-center sm:text-left">
                <p className="mb-3 text-sm opacity-70">Pick a face for your profile. Shuffle until one feels like you.</p>
                <motion.button whileTap={{ scale: 0.94, rotate: -3 }} type="button" onClick={handleRandomAvatar} className="btn btn-secondary gap-2">
                  <ShuffleIcon className="size-4" />
                  Generate Random Avatar
                </motion.button>
              </div>
            </div>

            <Field label="Full Name" icon={UserIcon}>
              <input type="text" name="fullName" value={formState.fullName} onChange={set("fullName")} className={inputClass} placeholder="Your full name" />
            </Field>

            <label className="form-control w-full gap-1.5">
              <span className="text-sm font-semibold opacity-80">Bio</span>
              <textarea name="bio" value={formState.bio} onChange={set("bio")}
                className="textarea h-28 rounded-2xl border-base-content/10 bg-base-200 text-base focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/20"
                placeholder="Tell others about yourself and your language learning goals" />
            </label>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="form-control w-full gap-1.5">
                <span className="text-sm font-semibold opacity-80">Native Language</span>
                <select name="nativeLanguage" value={formState.nativeLanguage} onChange={set("nativeLanguage")} className={selectClass}>
                  <option value="">Select your native language</option>
                  {LANGUAGES.map((lang) => <option key={`native-${lang}`} value={lang.toLowerCase()}>{lang}</option>)}
                </select>
              </label>
              <label className="form-control w-full gap-1.5">
                <span className="text-sm font-semibold opacity-80">Learning Language</span>
                <select name="learningLanguage" value={formState.learningLanguage} onChange={set("learningLanguage")} className={selectClass}>
                  <option value="">Select language you&apos;re learning</option>
                  {LANGUAGES.map((lang) => <option key={`learning-${lang}`} value={lang.toLowerCase()}>{lang}</option>)}
                </select>
              </label>
            </div>

            <Field label="Location" icon={MapPinIcon}>
              <input type="text" name="location" value={formState.location} onChange={set("location")} className={inputClass} placeholder="City, Country" />
            </Field>

            <motion.button whileTap={{ scale: 0.97 }} className="btn btn-primary btn-lg w-full" disabled={isPending} type="submit">
              {!isPending ? (
                <>Complete Onboarding</>
              ) : (
                <><LoaderIcon className="size-5 animate-spin" />Onboarding...</>
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* LIVE PREVIEW */}
        <motion.aside className="lg:sticky lg:top-10 lg:self-start" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}>
          <p className="mb-3 text-sm font-semibold opacity-60">How others will see you</p>
          <div data-testid="profile-preview" className="ring-soft overflow-hidden rounded-[2rem] bg-base-200">
            <div className="relative h-28 bg-gradient-to-br from-primary/40 via-secondary/30 to-transparent">
              <span className="absolute -right-2 -top-4 font-display text-8xl font-black opacity-10">{(formState.nativeLanguage || "hi").slice(0, 2).toUpperCase()}</span>
            </div>
            <div className="space-y-4 p-6 pt-0">
              <div className="-mt-12 flex items-end gap-3">
                <Avatar src={formState.profilePic} alt="" className="size-24 rounded-3xl object-cover ring-4 ring-base-200" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{formState.fullName || "Your name"}</h2>
                {formState.location && <p className="flex items-center gap-1 text-sm opacity-60"><MapPinIcon className="size-3" aria-hidden="true" />{formState.location}</p>}
              </div>
              {(formState.nativeLanguage || formState.learningLanguage) && (
                <LangBridge native={formState.nativeLanguage} learning={formState.learningLanguage} className="flex-wrap" />
              )}
              <p className="text-sm opacity-75">{formState.bio || "Your bio will appear here."}</p>
              <span className="btn btn-primary btn-sm pointer-events-none w-full" aria-hidden="true">Send Friend Request</span>
            </div>
          </div>
          <div className="mt-6 flex justify-center">
            <Ghost size={progress === 100 ? 110 : 90} mood={progress === 100 ? "wow" : "happy"} />
          </div>
        </motion.aside>
      </div>
    </div>
  );
};

export default OnboardingPage;
