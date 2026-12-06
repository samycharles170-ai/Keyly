import UIKit

/**
 * Extension clavier iOS réelle (UIInputViewController) pour Keyly.
 * Lit la configuration partagée via App Group et saisit dans toutes les apps iOS.
 */
class KeyboardViewController: UIInputViewController {

    private var isUpper = true
    private var layoutMode = "keyly-azerty"
    private var isDark = false
    private let stackView = UIStackView()

    override func viewDidLoad() {
        super.viewDidLoad()
        loadConfig()
        setupKeyboardUI()
    }

    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        loadConfig()
        rebuildKeys()
    }

    private func loadConfig() {
        guard
            let shared = UserDefaults(suiteName: KeylyKeyboardPlugin.appGroupId),
            let raw = shared.string(forKey: KeylyKeyboardPlugin.configKey),
            let data = raw.data(using: .utf8),
            let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
        else { return }

        layoutMode = (json["layout"] as? String) ?? "keyly-azerty"
        let themeId = (json["themeId"] as? String) ?? "classique-clair"
        isDark = themeId == "samsung-noir" || themeId == "noir-mat"
    }

    private func setupKeyboardUI() {
        stackView.axis = .vertical
        stackView.spacing = 7
        stackView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stackView)

        NSLayoutConstraint.activate([
            stackView.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 4),
            stackView.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -4),
            stackView.topAnchor.constraint(equalTo: view.topAnchor, constant: 8),
            stackView.bottomAnchor.constraint(equalTo: view.bottomAnchor, constant: -8),
        ])
        rebuildKeys()
    }

    private func rebuildKeys() {
        stackView.arrangedSubviews.forEach { $0.removeFromSuperview() }
        view.backgroundColor = isDark ? .black : UIColor(red: 0.82, green: 0.83, blue: 0.85, alpha: 1)

        let rows: [[String]] = layoutMode == "keyly-qwerty"
            ? [
                ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
                ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
                ["SHIFT", "z", "x", "c", "v", "b", "n", "m", "DEL"],
              ]
            : [
                ["a", "z", "e", "r", "t", "y", "u", "i", "o", "p"],
                ["q", "s", "d", "f", "g", "h", "j", "k", "l", "m"],
                ["SHIFT", "w", "x", "c", "v", "b", "n", "DEL"],
              ]

        for row in rows {
            let rowStack = UIStackView()
            rowStack.axis = .horizontal
            rowStack.spacing = 5
            rowStack.distribution = .fillEqually
            rowStack.heightAnchor.constraint(equalToConstant: 42).isActive = true

            for key in row {
                rowStack.addArrangedSubview(makeKeyButton(code: key))
            }
            stackView.addArrangedSubview(rowStack)
        }

        let bottom = UIStackView()
        bottom.axis = .horizontal
        bottom.spacing = 6
        bottom.heightAnchor.constraint(equalToConstant: 42).isActive = true
        bottom.addArrangedSubview(makeKeyButton(code: "GLOBE", isAction: true))
        bottom.addArrangedSubview(makeKeyButton(code: "SPACE"))
        bottom.addArrangedSubview(makeKeyButton(code: "SEND", isAction: true))
        stackView.addArrangedSubview(bottom)
    }

    private func makeKeyButton(code: String, isAction: Bool = false) -> UIButton {
        let btn = UIButton(type: .system)
        let title: String
        switch code {
        case "SHIFT": title = "⇧"
        case "DEL": title = "⌫"
        case "GLOBE": title = "🌐"
        case "SPACE": title = layoutMode == "keyly-qwerty" ? "English" : "Français"
        case "SEND": title = "Retour"
        default: title = isUpper ? code.uppercased() : code
        }

        btn.setTitle(title, for: .normal)
        btn.layer.cornerRadius = 6
        btn.backgroundColor = code == "SEND"
            ? .systemBlue
            : (isAction || code == "SHIFT" || code == "DEL")
                ? (isDark ? UIColor(white: 0.14, alpha: 1) : UIColor(white: 0.68, alpha: 1))
                : (isDark ? UIColor(white: 0.22, alpha: 1) : .white)
        btn.setTitleColor((isDark || code == "SEND") ? .white : .black, for: .normal)
        btn.accessibilityIdentifier = code
        btn.addTarget(self, action: #selector(handleKeyTap(_:)), for: .touchUpInside)
        return btn
    }

    @objc private func handleKeyTap(_ sender: UIButton) {
        guard let code = sender.accessibilityIdentifier else { return }
        switch code {
        case "SHIFT":
            isUpper.toggle()
            rebuildKeys()
        case "DEL":
            textDocumentProxy.deleteBackward()
        case "GLOBE":
            advanceToNextInputMode()
        case "SPACE":
            textDocumentProxy.insertText(" ")
        case "SEND":
            textDocumentProxy.insertText("\n")
        default:
            textDocumentProxy.insertText(isUpper ? code.uppercased() : code)
            if isUpper {
                isUpper = false
                rebuildKeys()
            }
        }
    }
}
