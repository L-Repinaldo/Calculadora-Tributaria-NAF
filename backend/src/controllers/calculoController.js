
const prisma = require('../config/prisma');

const asyncHandler = require('../utils/handler/asyncHandler');
const CalculoError = require('../utils/errors/calculoError');

const calculoController = {

    create: asyncHandler(async (req, res) => {
        const { tipoProfissao, faturamento, custos } = req.body;
        const userId = req.userId;

        if (!tipoProfissao || faturamento === undefined || faturamento === null) {
            throw CalculoError.MissingFields();
        }

        const rendaNum = parseFloat(faturamento);
        const custosNum = custos ? parseFloat(custos) : 0;

        if (
            !Number.isFinite(rendaNum) ||
            !Number.isFinite(custosNum) ||
            rendaNum < 0 ||
            custosNum < 0
        ) {
            throw CalculoError.InvalidValues();
        }

        // --- REGRA DE NEGÓCIO DA PESSOA FÍSICA ---

        const basePF = rendaNum - custosNum;
        let impostoPF = 0;
        let faixaPF = "Isento";

        if (basePF <= 2428.8) {
            faixaPF = "Isento";
        } else if (basePF <= 2826.65) {
            impostoPF = basePF * 0.075 - 182.16;
            faixaPF = "7,5%";
        } else if (basePF <= 3751.05) {
            impostoPF = basePF * 0.15 - 394.16;
            faixaPF = "15%";
        } else if (basePF <= 4664.68) {
            impostoPF = basePF * 0.225 - 675.49;
            faixaPF = "22,5%";
        } else {
            impostoPF = basePF * 0.275 - 908.73;
            faixaPF = "27,5%";
        }

        impostoPF = Math.max(0, impostoPF);

        // --- REGRA DE NEGÓCIO DA PESSOA JURÍDICA ---

        let simples = 0;

        if (tipoProfissao.toLowerCase() === "advogado") {
            simples = rendaNum * 0.045;
        } else {
            simples = rendaNum * 0.06;
        }

        const salario28 = rendaNum * 0.28;
        const salarioMin = 1621;
        const salarioBase = Math.max(salario28, salarioMin);

        const inss = salarioBase * 0.11;
        const impostoPJ = simples + inss;

        // --- COMPARAÇÃO TRIBUTÁRIA ---

        const economiaMensal = Math.abs(impostoPJ - impostoPF);

        const melhorOpcao = impostoPJ < impostoPF
            ? "Pessoa Jurídica (PJ)"
            : "Pessoa Física (PF)";

        // --- PERSISTÊNCIA ---

        const novoCalculo = await prisma.calculo.create({
            data: {
                userId,
                tipoProfissao,
                faturamento: rendaNum,
                custos: custosNum,
                impostoPF,
                impostoPJ,
                melhorOpcao,
                economiaMensal
            }
        });

        return res.status(201).json({
            message: "Cálculo simulado e salvo com sucesso!",
            calculo: novoCalculo
        });
    }),

    history: asyncHandler(async (req, res) => {
        const userId = req.userId;

        const historico = await prisma.calculo.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });

        return res.status(200).json(historico);
    })
};

module.exports = calculoController;