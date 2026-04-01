from pathlib import Path
from jinja2 import Environment, FileSystemLoader

def render_template(templates_dir: str, template_name: str, context: dict, output_path: str) -> str:
    env = Environment(loader=FileSystemLoader(templates_dir), trim_blocks=True, lstrip_blocks=True)
    template = env.get_template(template_name)
    rendered = template.render(**context)
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    Path(output_path).write_text(rendered, encoding="utf-8")
    return output_path

