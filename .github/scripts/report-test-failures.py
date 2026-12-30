"""Turns the failed tests of a Maven step into GitHub annotations.

Mi Academia reads them from the public API, because logs need a token. Usage:
    report-test-failures.py "<objective title>" TestClassA TestClassB
"""

import sys
import xml.etree.ElementTree as ET
from pathlib import Path

MAX_MESSAGE = 600


def escape(text, is_property=False):
    text = text.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
    return text.replace(":", "%3A").replace(",", "%2C") if is_property else text


def failures(report):
    for case in ET.parse(report).getroot().iter("testcase"):
        problem = case.find("failure")
        if problem is None:
            problem = case.find("error")
        if problem is not None:
            message = (problem.get("message") or problem.get("type") or "").strip()
            yield case.get("name"), message[:MAX_MESSAGE]


def main():
    objective, *classes = sys.argv[1:]
    for name in classes:
        for report in sorted(Path("target/surefire-reports").glob(f"TEST-*.{name}.xml")):
            for test, message in failures(report):
                title = escape(f"{objective} | {name}.{test}", is_property=True)
                print(f"::error title={title}::{escape(message) or 'Sin mensaje'}")


if __name__ == "__main__":
    main()
