interface MainMenuProps {
  visible?: boolean;
}

export function MainMenu({
  visible = false,
}: MainMenuProps) {
  if (!visible) {
    return null;
  }

  return (
    <section className="main-menu">
      <div className="main-menu-content">
        <span>REALISTIC RACING</span>

        <h2>MAIN MENU</h2>

        <button type="button">
          Continue
        </button>

        <button type="button">
          Settings
        </button>
      </div>
    </section>
  );
}