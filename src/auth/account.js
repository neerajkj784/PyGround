const form=document.querySelector("#authForm");
const el=id=>document.getElementById(id);
let creating=false;
const api=window.pygroundAccount;
function feedback(error){
    const messages={
        "auth/popup-blocked":"Allow pop-ups for PyGround, then try again.",
        "auth/popup-closed-by-user":"Sign-in was canceled. You can try again.",
        "auth/account-exists-with-different-credential":"This email already has an account. Sign in with your original method. To add GitHub, open Account and choose Link GitHub account.",
        "auth/invalid-credential":"Check your email address and password.",
        "auth/email-already-in-use":"This email already has an account. Sign in or reset your password.",
        "auth/weak-password":"Choose a stronger password with at least six characters.",
        "auth/too-many-requests":"Too many attempts. Try again later.",
        "auth/network-request-failed":"Could not reach the account service. Check your connection."
    };
    const local=[
        "Sign in again to save your profile.",
        "Sign in to your existing PyGround account first.",
        "Reconnect to sync pending changes before signing out.",
        "Changes are still syncing. Check your connection and try signing out again."
    ];
    el("notice").textContent=messages[error.code] || (local.includes(error.message)?error.message:"PyGround could not finish that request. Please try again.");
}
function showUser(user){
    form.hidden=true;
    el("providers").hidden=true;
    el("google").hidden=el("github").hidden=true;
    el("mode").hidden=el("reset").hidden=true;
    el("logout").hidden=false;
    el("linkGithub").hidden=user.providerData.some(provider => provider.providerId === "github.com");
    el("heading").textContent="Your account";
    el("intro").textContent=user.email;
    el("profile").hidden=false;
    el("profileName").textContent=user.displayName || "Add your name";
    el("displayName").value=user.displayName || "";
    el("back").textContent="Continue learning";
}
async function perform(fn){
    for(const button of document.querySelectorAll("button")) button.disabled=true;
    el("notice").textContent="";
    try{await fn(await api.connect());}catch(e){feedback(e);}
    finally{for(const button of document.querySelectorAll("button")) button.disabled=false;}
}
el("mode").onclick=()=>{
    creating=!creating;
    el("heading").textContent=el("primary").textContent=creating?"Create an account":"Sign in";
    el("mode").textContent=creating?"Use an existing account":"Create an account";
    form.elements.password.autocomplete=creating?"new-password":"current-password";
};
form.onsubmit=e=>{
    e.preventDefault();
    perform(async ({auth,authSdk})=>{
        const action=creating?authSdk.createUserWithEmailAndPassword:authSdk.signInWithEmailAndPassword;
        await action(auth,form.elements.email.value.trim(),form.elements.password.value);
        localStorage.setItem(api.marker,"1");
        location.replace("./#home");
    });
};
el("reset").onclick=()=>{
    location.assign("./reset-password.html");
};
el("profileForm").onsubmit=async event=>{
    event.preventDefault();
    if(el("saveProfile").disabled) return;
    const name=el("displayName").value.trim();
    if(!name || name.length>100){
        el("notice").textContent="Enter your name using 1 to 100 characters.";
        el("displayName").focus();
        return;
    }
    el("displayName").disabled=true;
    try {
        await perform(async ({auth,authSdk})=>{
            if(!auth.currentUser) throw Error("Sign in again to save your profile.");
            await authSdk.updateProfile(auth.currentUser,{displayName:name});
            showUser(auth.currentUser);
            el("notice").textContent="Your name has been saved.";
        });
    } finally {el("displayName").disabled=false;}
};
el("linkGithub").onclick = () => perform(async ({auth, authSdk}) => {
    const user = auth.currentUser;
    if (!user) throw Error("Sign in to your existing PyGround account first.");
    await authSdk.linkWithPopup(user, new authSdk.GithubAuthProvider());
    el("linkGithub").hidden = true;
    el("notice").textContent = "GitHub is linked. You can now use it to sign in to this account.";
});
el("logout").onclick=()=>perform(async ({auth,authSdk,db,store})=>{
    if(!navigator.onLine) throw Error("Reconnect to sync pending changes before signing out.");
    let timer;
    try{
        await Promise.race([store.waitForPendingWrites(db),new Promise((_,reject)=>{
            timer=setTimeout(()=>reject(Error("Changes are still syncing. Check your connection and try signing out again.")),15000);
        })]);
    }finally{clearTimeout(timer)}
    await authSdk.signOut(auth);
    localStorage.removeItem(api.marker);
    location.replace("./#home");
});
if(localStorage.getItem(api.marker)) perform(async ({auth,authSdk})=>{
    if(auth.currentUser){
        showUser(auth.currentUser);
        await authSdk.reload(auth.currentUser);
        showUser(auth.currentUser);
    }
});

for (const name of ["google", "github"]) {
    el(name).onclick = () => perform(async ({auth, authSdk}) => {
        const provider = name === "google" ? new authSdk.GoogleAuthProvider() : new authSdk.GithubAuthProvider();
        await authSdk.signInWithPopup(auth, provider);
        localStorage.setItem(api.marker, "1");
        location.replace("./#home");
    });
}
api.connect().catch(() => {});
