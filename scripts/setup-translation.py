"""Run with python3 scripts/setup-translation.py. Installs the six local Argos models."""
import shutil
import subprocess
import sys
import tempfile
import venv
import zipfile
from pathlib import Path

root = Path.home() / '.local/share/AstryxPayloadLab/translate'
root.mkdir(exist_ok=True, parents=True)


def install(pair, archive):
    with zipfile.ZipFile(archive) as z, tempfile.TemporaryDirectory(dir=root) as staging:
        stage = Path(staging)
        for name in z.namelist():
            relative = Path(*Path(name).parts[1:])
            if '..' in relative.parts or relative.is_absolute() or name.endswith('/'):
                continue
            if relative.name == 'sentencepiece.model' or str(relative).startswith('model/') or relative.name in ['LICENSE','README.md','metadata.json']:
                target = stage / relative
                target.parent.mkdir(parents=True, exist_ok=True)
                with z.open(name) as source, target.open('wb') as out:
                    shutil.copyfileobj(source, out)
        for name in ['sentencepiece.model','model/model.bin']:
            if not (stage / name).is_file():
                raise ValueError('Invalid model ' + pair)
        stage.rename(root / pair)


if __name__ == '__main__':
    if not (root / 'venv/bin/python').exists():
        venv.create(root / 'venv', with_pip=True)
    subprocess.run([root / 'venv/bin/python', '-m', 'pip', 'install','ctranslate2==4.7.1','sentencepiece==0.2.1'],check=True)
    for lang in ('th','zh','ar'):
        for pair in ('en_' + lang,lang + '_en'):
            if (root / pair).exists():
                continue
            version = '1_0' if lang == 'ar' else '1_9'
            url = f'https://argos-net.com/v1/translate-{pair}-{version}.argosmodel'
            path = root / (pair + '.zip')
            subprocess.run(['curl','-fL','-C','-','--retry','3',url,'-o',path],check=True)
            install(pair,path)
            path.unlink()
