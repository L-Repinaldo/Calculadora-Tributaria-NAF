const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const profissoes2026 = [
        { slug: 'psicologo', nome: 'Psicólogo(a)', usaFatorR: false },
        { slug: 'arquiteto', nome: 'Arquiteto(a)', usaFatorR: false },
        { slug: 'advogado', nome: 'Advogado(a)', usaFatorR: false },
        { slug: 'medico', nome: 'Médico(a)', usaFatorR: true },
        { slug: 'dentista', nome: 'Dentista', usaFatorR: true }
    ];

    for (const prof of profissoes2026) {
        await prisma.profissao.upsert({
            where: { slug: prof.slug },
            update: {
                nome: prof.nome,
                usaFatorR: prof.usaFatorR,
                ativo: true
            },
            create: {
                slug: prof.slug,
                nome: prof.nome,
                usaFatorR: prof.usaFatorR,
                ativo: true
            }
        });
    }

    const faixasIrpf2026 = [
        { ate: 2428.80, aliquota: 0, deducao: 0, label: 'Isento' },
        { ate: 2826.65, aliquota: 0.075, deducao: 182.16, label: '7,5%' },
        { ate: 3751.05, aliquota: 0.15, deducao: 394.16, label: '15%' },
        { ate: 4664.68, aliquota: 0.225, deducao: 675.49, label: '22,5%' },
        { ate: null, aliquota: 0.275, deducao: 908.73, label: '27,5%' }
    ];

    const aliquotasPj2026 = {
        advogado: 0.045,
        psicologo: 0.06,
        arquiteto: 0.06,
        medico: 0.06,
        dentista: 0.06,
        padrao: 0.06
    };

    const parametrosPf2026 = {
        rendaMaxima: 15000,
        observacao: 'Parâmetros iniciais de 2026 (ajustáveis no banco sem alterar código)'
    };

    const parametrosPj2026 = {
        fatorRThreshold: 0.28,
        percentualProLabore: 0.28,
        salarioMinimoReferencia: 1621,
        aliquotaInssProLabore: 0.11,
        rendaMaxima: 15000
    };

    await prisma.parametroTributario.upsert({
        where: { ano: 2026 },
        update: {
            faixasIrpf: faixasIrpf2026,
            aliquotasPj: aliquotasPj2026,
            parametrosPf: parametrosPf2026,
            parametrosPj: parametrosPj2026
        },
        create: {
            ano: 2026,
            faixasIrpf: faixasIrpf2026,
            aliquotasPj: aliquotasPj2026,
            parametrosPf: parametrosPf2026,
            parametrosPj: parametrosPj2026
        }
    });

    console.log('Seed de 2026 executado com sucesso!');
}

main()
    .catch((err) => {
        console.error('Erro ao executar seed:', err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
