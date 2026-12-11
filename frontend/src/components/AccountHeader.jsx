import "./AccountHeader.css";
export function AccountHeader({ signedInUser }){ //Displays the signed-in user's name
    if (!signedInUser) {
        return null;
    }
    const firstName= signedInUser.FirstName ?? signedInUser.firstName??"";
    const lastName= signedInUser.lastName ?? signedInUser.LastName??"";
    return (
        <header className="account-header">
            <div className="account-name">
                {firstName}{" "}{lastName? `${lastName.charAt(0)}.`: ""}
            </div>
        </header>
    );
}