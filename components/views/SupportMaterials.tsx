
import React from 'react';
import Card from '../common/Card';
import Button from '../common/Button';

const SupportMaterials: React.FC = () => {
    const handleOpenCatalog = () => {
        window.open('http://catalogo.grupohinode.com/', '_blank', 'noopener,noreferrer');
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-hnd-blue mb-6">Matérias de Apoio</h1>
            <Card>
                <div className="flex flex-col items-start gap-4">
                    <h2 className="text-xl font-bold text-hnd-blue">Catálogo de Produtos</h2>
                    <p className="text-gray-700">Acesse o catálogo oficial de produtos para visualizar todas as novidades e informações detalhadas.</p>
                    <Button onClick={handleOpenCatalog}>
                        Catálogo
                    </Button>
                </div>
            </Card>
        </div>
    );
};

export default SupportMaterials;
