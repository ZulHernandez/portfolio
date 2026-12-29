export interface CardText {
	title: string;
	description: string;
}

const CoCards = ({ cards }: { cards: CardText[] }) => (
	<div className="io-cards">
		{cards.map(({ title, description }) => (
			<div className="io-cards__card" key={title}>
				<h4>{title}</h4>
				<span className="text-normal">{description}</span>
			</div>
		))}
	</div>
);

export default CoCards;
