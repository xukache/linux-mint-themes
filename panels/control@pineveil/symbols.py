"""Pineveil panel glyphs. Filled contours survive Cinnamon's symbolic recoloring."""


def build(dest):
    def write(name, *paths):
        shapes = ''.join(f'<path fill-rule="evenodd" d="{p}"/>' for p in paths if p)
        (dest / f"{name}-symbolic.svg").write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">{shapes}</svg>\n'
        )

    # Rounded Ethernet socket, with the latch and four contacts cut out.
    socket = ('M5 3H19Q22 3 22 6V16Q22 19 19 19H16V21H8V19H5Q2 19 2 16V6Q2 3 5 3Z'
              'M5 5Q4 5 4 6V16Q4 17 5 17H10V19H14V17H19Q20 17 20 16V6Q20 5 19 5Z')
    contacts = ''.join(f'M{x} 7h1.8v4h-1.8Z' for x in (6.6, 9.6, 12.6, 15.6))
    write("network-wired", socket, contacts)
    write("network-offline", socket, "M8 8.4 9.4 7 12 9.6 14.6 7 16 8.4 13.4 11 16 13.6 14.6 15 12 12.4 9.4 15 8 13.6 10.6 11Z")

    # Use the original Pineveil Wi-Fi silhouette for the full-strength state.
    arcs = [
        "M10.4 20.5a1.6 1.6 0 1 1 3.2 0a1.6 1.6 0 1 1-3.2 0",
        "M8 16.4Q12 12.8 16 16.4L14.4 18.2Q12 16.2 9.6 18.2Z",
        "M4.4 12.3Q12 5.5 19.6 12.3L18 14.2Q12 8.9 6 14.2Z",
    ]
    for count, strength in enumerate(("weak", "ok", "good"), 1):
        write("network-wireless-signal-" + strength, *arcs[:count])

    speaker = ('M3 7H6L11 3Q13 1.5 13 4V20Q13 22.5 11 21L6 17H3Q1 17 1 15V9Q1 7 3 7Z'
               'M3 9V15H6.7L11 18.4V5.6L6.7 9Z')
    inner = 'M16.1 7.4Q20.4 12 16.1 16.6L14.7 15.2Q17.6 12 14.7 8.8Z'
    outer = 'M19.4 4.2Q26.7 12 19.4 19.8L18 18.4Q24 12 18 5.6Z'
    write("audio-volume-muted", speaker, "M15 9.4 16.4 8 19 10.6 21.6 8 23 9.4 20.4 12 23 14.6 21.6 16 19 13.4 16.4 16 15 14.6 17.6 12Z")
    write("audio-volume-low", speaker, 'M15.5 9.5a2.5 2.5 0 0 1 0 5Z')
    write("audio-volume-medium", speaker, inner)
    write("audio-volume-high", speaker, inner, outer)

    frame = ('M3 5H18Q21 5 21 8V16Q21 19 18 19H3Q0 19 0 16V8Q0 5 3 5Z'
             'M3 7Q2 7 2 8V16Q2 17 3 17H18Q19 17 19 16V8Q19 7 18 7Z'
             'M22 9Q24 9 24 11V13Q24 15 22 15Z')
    for level in range(0, 101, 10):
        fill = f'M4 9H{4 + 13 * level / 100:g}V15H4Z' if level else ''
        write(f"battery-{level}", frame, fill)
    write("battery-charging", frame, "M11 7.5H14L11 11H15L9 16.5H7L10 13H6Z")
