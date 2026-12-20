import typing

####


def write_svg_header(fh: typing.TextIO, font_size: float) -> None:
    fh.write(f"""<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:svg="http://www.w3.org/2000/svg" viewBox="-150 -150 300 300">
<style>text {{ font-family: "sans-serif"; font-size: {font_size}px; }}</style>
<circle id="circle1" fill="none" stroke="red" stroke-width="0.1px" cx="0" cy="0" r="{font_size * 5 / 2}"/>
<path fill="none" stroke="blue" stroke-width="0.1px" d="M-100,0 h200 M0,-100 v200"/>
""")


def write_svg_footer(fh: typing.TextIO) -> None:
    fh.write("</svg>\n")
